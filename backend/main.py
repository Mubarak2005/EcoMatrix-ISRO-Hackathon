from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from geopy.geocoders import Nominatim
import ee

ee.Initialize(project="stunning-saga-413812")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_city_bbox(city_name):
    geolocator = Nominatim(user_agent="ecomatrix")
    location = geolocator.geocode(city_name, exactly_one=True)

    if not location:
        return None, None

    south, north, west, east = map(float, location.raw["boundingbox"])

    city_geometry = ee.Geometry.Rectangle([west, south, east, north])

    center = {
        "lat": float(location.latitude),
        "lng": float(location.longitude),
    }

    return city_geometry, center


@app.get("/analyze-city")
def analyze_city(city: str):
    city_geometry, center = get_city_bbox(city)

    if city_geometry is None:
        return {"error": "City not found"}

    collection = (
        ee.ImageCollection("LANDSAT/LC08/C02/T1_L2")
        .filterBounds(city_geometry)
        .filterDate("2025-05-01", "2025-05-31")
        .filterMetadata("CLOUD_COVER", "less_than", 20)
    )

    image_count = collection.size().getInfo()

    if image_count == 0:
        return {"error": "No Landsat images found for this city/date range"}

    image = collection.median().clip(city_geometry)

    lst = (
        image.select("ST_B10")
        .multiply(0.00341802)
        .add(149.0)
        .subtract(273.15)
        .rename("temperature")
    )

    lst_class = lst.expression(
        """
        b('temperature') < 35 ? 1 :
        b('temperature') < 40 ? 2 :
        b('temperature') < 45 ? 3 :
        b('temperature') < 50 ? 4 :
        5
        """
    ).rename("temp_class").toInt()

    vectors = lst_class.reduceToVectors(
        geometry=city_geometry,
        scale=500,
        geometryType="polygon",
        eightConnected=False,
        labelProperty="temp_class",
        maxPixels=1e13,
    )

    def add_temp(feature):
        temp = lst.reduceRegion(
            reducer=ee.Reducer.mean(),
            geometry=feature.geometry(),
            scale=30,
            maxPixels=1e13,
        ).get("temperature")

        return feature.set({
            "temperature": temp,
            "city": city,
        })

    vectors = (
        vectors
        .map(add_temp)
        .filter(ee.Filter.notNull(["temperature"]))
        .sort("temperature", False)
        .limit(200)
    )

    geojson = vectors.getInfo()

    return {
        "city": city,
        "center": center,
        "image_count": image_count,
        "geojson": geojson,
    }