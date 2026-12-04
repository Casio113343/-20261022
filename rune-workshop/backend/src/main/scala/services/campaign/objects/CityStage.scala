package services.campaign.objects

enum CityStage(val code: String):
  case Planning extends CityStage("planning")
  case Saved extends CityStage("saved")
  case Evacuated extends CityStage("evacuated")
  case Lost extends CityStage("lost")
