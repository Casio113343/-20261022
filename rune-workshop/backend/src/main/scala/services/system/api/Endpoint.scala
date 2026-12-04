package services.system.api

import cats.effect.IO
import io.circe.{Decoder, Encoder, Json}
import io.circe.syntax.*
import scala.reflect.ClassTag

final case class Endpoint(name: String, invoke: Json => IO[Either[String, Json]])

object Endpoint:
  private def nameOf[M](using tag: ClassTag[M]): String =
    tag.runtimeClass.getSimpleName.stripSuffix("Message").toLowerCase(java.util.Locale.ROOT)

  def noInput[A: Encoder, M <: StatelessMessage[A]: ClassTag](message: M): Endpoint =
    Endpoint(nameOf[M], _ => message.plan.map(result => Right(result.asJson)))

  def public[I: Decoder, A: Encoder, M <: StatelessMessage[A]: ClassTag](build: I => M): Endpoint =
    Endpoint(nameOf[M], json => json.as[I] match
      case Right(input) => build(input).plan.map(result => Right(result.asJson))
      case Left(_) => IO.pure(Left("请求字段缺失或格式错误。"))
    )
