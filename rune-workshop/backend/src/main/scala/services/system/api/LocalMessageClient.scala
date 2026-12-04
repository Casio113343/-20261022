package services.system.api

import cats.effect.IO
import io.circe.{Decoder, Encoder}
import io.circe.parser.decode
import io.circe.syntax.*
import java.net.URI
import java.net.http.{HttpClient, HttpRequest, HttpResponse}
import java.time.Duration

final case class LocalMessageClient(client: HttpClient, port: Int):
  def post[I: Encoder, A: Decoder](route: String, payload: I): IO[A] =
    val request = HttpRequest.newBuilder(URI.create(s"http://127.0.0.1:$port/api/$route"))
      .timeout(Duration.ofSeconds(5)).header("Content-Type", "application/json")
      .POST(HttpRequest.BodyPublishers.ofString(payload.asJson.noSpaces)).build()
    IO.fromCompletableFuture(IO.delay(client.sendAsync(request, HttpResponse.BodyHandlers.ofString())))
      .flatMap { response =>
        if response.statusCode() != 200 then IO.raiseError(new IllegalStateException(s"依赖服务返回 ${response.statusCode()}"))
        else IO.fromEither(decode[A](response.body()))
      }
