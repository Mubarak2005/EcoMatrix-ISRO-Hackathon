import ee

service_account = "ecomatrix@stunning-saga-413812.iam.gserviceaccount.com"

credentials = ee.ServiceAccountCredentials(
    service_account,
    "service-account.json"
)

ee.Initialize(
    credentials=credentials,
    project="stunning-saga-413812"
)