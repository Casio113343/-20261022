package services.system

import cats.effect.{IO, Resource}
import java.sql.{Connection, DriverManager}

object DatabaseSession:
  private def required(key: String): IO[String] =
    IO(sys.env.get(key).filter(_.nonEmpty)).flatMap(v =>
      IO.fromOption(v)(new IllegalArgumentException(s"缺少 $key")))

  private def open: IO[Connection] =
    (for
      url <- required("MIDNIGHT_DB_URL")
      user <- required("MIDNIGHT_DB_USER")
      password <- required("MIDNIGHT_DB_PASSWORD")
      db <- IO.blocking(DriverManager.getConnection(url, user, password))
    yield db)

  def withTransactionConnection[A](run: Connection => IO[A]): IO[A] =
    Resource.make(open)(db => IO.blocking(db.close())).use { db =>
      IO.blocking(db.setAutoCommit(false)) *>
        IO.uncancelable { poll =>
          val rollback = IO.blocking(db.rollback())
          poll(IO.defer(run(db))).onCancel(rollback)
            .flatTap(_ => IO.blocking(db.commit()))
            .onError(_ => rollback)
        }
    }
