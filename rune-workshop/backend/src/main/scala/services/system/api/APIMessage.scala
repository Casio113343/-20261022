package services.system.api

import cats.effect.IO
import java.sql.Connection

trait APIMessage[A]:
  def plan(connection: Connection): IO[A]

trait StatelessMessage[A] extends APIMessage[A]:
  def plan: IO[A]

  final def plan(connection: Connection): IO[A] = plan
