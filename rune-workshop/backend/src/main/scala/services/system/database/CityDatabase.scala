package services.system.database

import cats.effect.{IO, Resource}
import java.sql.{Connection, DriverManager}

final case class CityDatabase(url: String, username: String, password: String):
  def connection: Resource[IO, Connection] =
    Resource.fromAutoCloseable(IO.blocking(DriverManager.getConnection(url, username, password)))

object CityDatabase:
  def fromEnv: IO[CityDatabase] = IO.delay {
    CityDatabase(
      sys.env.getOrElse("RUNE_DB_URL", "jdbc:postgresql://127.0.0.1:55436/postgres"),
      sys.env.getOrElse("RUNE_DB_USER", "city"),
      sys.env.getOrElse("RUNE_DB_PASSWORD", "")
    )
  }
