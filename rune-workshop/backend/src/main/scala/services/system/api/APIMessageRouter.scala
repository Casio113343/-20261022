package services.system.api

import cats.effect.IO
import io.circe.Json
import org.http4s.*
import org.http4s.circe.*
import org.http4s.dsl.io.*

object APIMessageRouter:
  private def error(message: String): Json = Json.obj("message" -> Json.fromString(message))

  def routes(endpoints: Vector[Endpoint]): HttpRoutes[IO] =
    require(endpoints.map(_.name).distinct.size == endpoints.size, "消息路由名重复")
    HttpRoutes.of[IO] {
      case GET -> Root / "api" / "health" => Ok(Json.obj("status" -> Json.fromString("ok")))
      case request @ POST -> Root / "api" / name =>
        endpoints.find(_.name == name) match
          case None => NotFound(error("接口不存在。"))
          case Some(endpoint) =>
            request.body.take(16385).compile.toVector.flatMap { bytes =>
              if bytes.size > 16384 then PayloadTooLarge(error("请求过大。"))
              else io.circe.parser.parse(new String(bytes.toArray, java.nio.charset.StandardCharsets.UTF_8)) match
                case Left(_) => BadRequest(error("请求 JSON 无效。"))
                case Right(json) => endpoint.invoke(json).flatMap {
                  case Left(message) => BadRequest(error(message))
                  case Right(result) => Ok(result)
                }
            }
    }
