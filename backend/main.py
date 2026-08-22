from typing import Optional, Tuple

import ee
import requests
import time
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware


# ---------------------------------------------------------
# Earth Engine initialization
# ---------------------------------------------------------

import os
import json

SERVICE_ACCOUNT = os.getenv(
    "EE_SERVICE_ACCOUNT",
    "ecomatrix@stunning-saga-413812.iam.gserviceaccount.com",
)

EE_PROJECT_ID = os.getenv(
    "EE_PROJECT_ID",
    "stunning-saga-413812",
)

try:
    # Render: credentials are provided through environment variable
    EE_PRIVATE_KEY_JSON = os.getenv("EE_PRIVATE_KEY_JSON")

    if EE_PRIVATE_KEY_JSON:
        service_account_info = json.loads(EE_PRIVATE_KEY_JSON)

        credentials = ee.ServiceAccountCredentials(
            service_account,
            key_data=service_account_info["private_key"],
        )

    # Local: use service-account.json
    else:
        SERVICE_ACCOUNT_KEY_FILE = "service-account.json"

        credentials = ee.ServiceAccountCredentials(
            SERVICE_ACCOUNT,
            SERVICE_ACCOUNT_KEY_FILE,
        )

    ee.Initialize(
        credentials=credentials,
        project=EE_PROJECT_ID,
    )

    print("Google Earth Engine initialized successfully.")

except Exception as exc:
    raise RuntimeError(
        "Failed to initialize Google Earth Engine. "
        "Check the service account credentials, "
        "Earth Engine project ID, and Earth Engine API access."
    ) from exc

# try:
#     ee.Initialize(project="stunning-saga-413812")
# except Exception as exc:
#     raise RuntimeError(
#         "Failed to initialize Google Earth Engine. "
#         "Run 'earthengine authenticate' and verify your project ID."
#     ) from exc


# ---------------------------------------------------------
# FastAPI configuration
# ---------------------------------------------------------

app = FastAPI(
    title="TechnoSpark Urban Heat API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    # Credentials cannot safely be used with wildcard origins.
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


NOMINATIM_HEADERS = {
    "User-Agent": "EcoMatrix-Hackathon-App/1.0"
}


# ---------------------------------------------------------
# Helper functions
# ---------------------------------------------------------

def geojson_to_ee_geometry(geojson: Optional[dict]):
    """
    Convert Polygon or MultiPolygon GeoJSON into an Earth Engine geometry.
    """
    if not geojson:
        return None

    geometry_type = geojson.get("type")
    coordinates = geojson.get("coordinates")

    if not coordinates:
        return None

    try:
        if geometry_type == "Polygon":
            return ee.Geometry.Polygon(coordinates).simplify(100)

        if geometry_type == "MultiPolygon":
            return ee.Geometry.MultiPolygon(coordinates).simplify(100)

    except ee.EEException:
        return None

    return None


def get_city_boundary(
    city_name: str,
) -> Tuple[Optional[ee.Geometry], Optional[dict]]:
    """
    Get the city boundary and center coordinates from Nominatim.
    """
    url = "https://nominatim.openstreetmap.org/search"

    params = {
        "q": city_name,
        "format": "jsonv2",
        "polygon_geojson": 1,
        "addressdetails": 1,
        "limit": 1,
    }

    try:
        response = requests.get(
            url,
            params=params,
            headers=NOMINATIM_HEADERS,
            timeout=20,
        )
        response.raise_for_status()
        data = response.json()

    except requests.RequestException as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Nominatim request failed: {str(exc)}",
        ) from exc

    except ValueError as exc:
        raise HTTPException(
            status_code=502,
            detail="Nominatim returned an invalid JSON response.",
        ) from exc

    if not data:
        return None, None

    result = data[0]

    try:
        center = {
            "lat": float(result["lat"]),
            "lng": float(result["lon"]),
        }
    except (KeyError, TypeError, ValueError) as exc:
        raise HTTPException(
            status_code=502,
            detail="Nominatim returned invalid city coordinates.",
        ) from exc

    city_geometry = geojson_to_ee_geometry(result.get("geojson"))

    # Use the bounding box when polygon geometry is unavailable.
    if city_geometry is None:
        bounding_box = result.get("boundingbox")

        if not bounding_box or len(bounding_box) != 4:
            return None, center

        try:
            south, north, west, east = map(float, bounding_box)

            city_geometry = ee.Geometry.Rectangle(
                [west, south, east, north],
                geodesic=False,
            )

        except (TypeError, ValueError, ee.EEException):
            return None, center

    return city_geometry, center


def get_area_name(lat: float, lon: float) -> str:
    """
    Reverse-geocode coordinates into a neighbourhood or area name.
    """
    url = "https://nominatim.openstreetmap.org/reverse"

    params = {
        "lat": lat,
        "lon": lon,
        "format": "jsonv2",
        "zoom": 16,
        "addressdetails": 1,
    }

    try:
        response = requests.get(
            url,
            params=params,
            headers=NOMINATIM_HEADERS,
            timeout=10,
        )
        response.raise_for_status()

        data = response.json()
        address = data.get("address", {})

        return (
            address.get("suburb")
            or address.get("neighbourhood")
            or address.get("quarter")
            or address.get("residential")
            or address.get("city_district")
            or address.get("village")
            or address.get("town")
            or address.get("city")
            or address.get("county")
            or "Unknown Area"
        )

    except (requests.RequestException, ValueError):
        return "Unknown Area"


def mask_landsat_l2(image: ee.Image) -> ee.Image:
    """
    Mask cloud, cloud-shadow, cirrus, dilated-cloud and snow pixels
    from Landsat Collection 2 Level 2 images.
    """
    qa_pixel = image.select("QA_PIXEL")

    clear_mask = (
        qa_pixel.bitwiseAnd(1 << 1).eq(0)  # Dilated cloud
        .And(qa_pixel.bitwiseAnd(1 << 2).eq(0))  # Cirrus
        .And(qa_pixel.bitwiseAnd(1 << 3).eq(0))  # Cloud
        .And(qa_pixel.bitwiseAnd(1 << 4).eq(0))  # Cloud shadow
        .And(qa_pixel.bitwiseAnd(1 << 5).eq(0))  # Snow
    )

    saturation_mask = image.select("QA_RADSAT").eq(0)

    return image.updateMask(clear_mask).updateMask(saturation_mask)


def safe_round(value, default: float) -> float:
    """
    Safely convert and round an Earth Engine result.
    """
    if value is None:
        return default

    try:
        return round(float(value), 1)
    except (TypeError, ValueError):
        return default


# ---------------------------------------------------------
# API endpoints
# ---------------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "EcoMatrix Urban Heat API is running.",
        "endpoint": "/analyze-city?city=Vadodara",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/analyze-city")
def analyze_city(city: str):
    city = city.strip()

    if not city:
        raise HTTPException(
            status_code=400,
            detail="City name cannot be empty.",
        )

    city_geometry, center = get_city_boundary(city)

    if city_geometry is None:
        raise HTTPException(
            status_code=404,
            detail=f"Boundary for '{city}' was not found.",
        )

    try:
        collection = (
            ee.ImageCollection("LANDSAT/LC08/C02/T1_L2")
            .filterBounds(city_geometry)
            .filterDate("2024-04-01", "2024-07-01")
            .filter(ee.Filter.lt("CLOUD_COVER", 40))
            .map(mask_landsat_l2)
        )

        image_count = collection.size().getInfo()

        if not image_count:
            raise HTTPException(
                status_code=404,
                detail=(
                    "No Landsat images were found for the selected "
                    "city and date range."
                ),
            )

        image = collection.median().clip(city_geometry)

        # Landsat Collection 2 Level 2 surface-temperature conversion:
        # Kelvin = DN × 0.00341802 + 149.0
        # Celsius = Kelvin - 273.15
        lst = (
            image.select("ST_B10")
            .multiply(0.00341802)
            .add(149.0)
            .subtract(273.15)
            .rename("temperature")
            .clip(city_geometry)
        )

        stats = (
            lst.reduceRegion(
                reducer=ee.Reducer.minMax(),
                geometry=city_geometry,
                scale=100,
                maxPixels=1e13,
                bestEffort=True,
                tileScale=4,
            )
            .getInfo()
        )

        stats = stats or {}

        temp_min = safe_round(
            stats.get("temperature_min"),
            25.0,
        )
        temp_max = safe_round(
            stats.get("temperature_max"),
            60.0,
        )

        lst_class = (
            lst.expression(
                """
                temp < 32 ? 1 :
                temp < 36 ? 2 :
                temp < 40 ? 3 :
                temp < 44 ? 4 :
                5
                """,
                {
                    "temp": lst.select("temperature"),
                },
            )
            .rename("heat_class")
            .toInt()
            .clip(city_geometry)
        )

        vectors = lst_class.reduceToVectors(
            geometry=city_geometry,
            scale=500,
            geometryType="polygon",
            eightConnected=True,
            labelProperty="heat_class",
            reducer=ee.Reducer.countEvery(),
            maxPixels=1e13,
            bestEffort=True,
            tileScale=4,
        )

        # This function must be aligned with the other code inside
        # analyze_city. The original code had an indentation error here.
        def add_properties(feature):
            feature = ee.Feature(feature)

            heat_class = ee.Number(
                feature.get("heat_class")
            )

            clipped_geometry = feature.geometry().intersection(
                city_geometry,
                ee.ErrorMargin(1),
            )

            mean_temperature = lst.reduceRegion(
                reducer=ee.Reducer.mean(),
                geometry=clipped_geometry,
                scale=100,
                maxPixels=1e13,
                bestEffort=True,
                tileScale=4,
            ).get("temperature")

            centroid = clipped_geometry.centroid(
                ee.ErrorMargin(1)
            )

            coordinates = centroid.coordinates()

            longitude = coordinates.get(0)
            latitude = coordinates.get(1)

            risk = ee.String(
                ee.Algorithms.If(
                    heat_class.eq(1),
                    "Low",
                    ee.Algorithms.If(
                        heat_class.eq(2),
                        "Moderate",
                        ee.Algorithms.If(
                            heat_class.eq(3),
                            "High",
                            ee.Algorithms.If(
                                heat_class.eq(4),
                                "Very High",
                                "Extreme",
                            ),
                        ),
                    ),
                )
            )

            return ee.Feature(
                clipped_geometry,
                {
                    "heat_class": heat_class,
                    "temperature": mean_temperature,
                    "lat": latitude,
                    "lon": longitude,
                    "city": city,
                    "risk": risk,
                },
            )

        all_vectors = (
            vectors
            .map(add_properties)
            .filter(ee.Filter.notNull(["temperature", "lat", "lon"]))
        )

        # General map data.
        geojson = all_vectors.limit(300).getInfo()

        # Hottest areas sorted by mean polygon temperature.
        top_vectors = (
            all_vectors
            .sort("temperature", False)
            .limit(10)
        )

        top_geojson = top_vectors.getInfo()

    except HTTPException:
        raise

    except ee.EEException as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Google Earth Engine error: {str(exc)}",
        ) from exc

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"City analysis failed: {str(exc)}",
        ) from exc

    # Nominatim discourages rapid requests, so pause between
    # reverse-geocoding calls.
    for feature in top_geojson.get("features", []):
        properties = feature.get("properties", {})

        latitude = properties.get("lat")
        longitude = properties.get("lon")

        if latitude is None or longitude is None:
            properties["area"] = "Unknown Area"
            continue

        properties["area"] = get_area_name(
            float(latitude),
            float(longitude),
        )

        

    return {
        "city": city,
        "center": center,
        "date_range": {
            "start": "2024-04-01",
            "end": "2024-06-30",
        },
        "image_count": image_count,
        "temp_min": temp_min,
        "temp_max": temp_max,
        "geojson": geojson,
        "top_areas": top_geojson,
    }