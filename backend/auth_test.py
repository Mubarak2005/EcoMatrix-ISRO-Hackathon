# import ee

# ee.Authenticate(auth_mode="notebook")
# ee.Initialize(project="stunning-saga-413812")

# print("Earth Engine authenticated successfully")

import ee

ee.Initialize(project="stunning-saga-413812")

print(ee.ImageCollection("LANDSAT/LC08/C02/T1_L2").limit(1).size().getInfo())