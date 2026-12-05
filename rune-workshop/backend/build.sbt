ThisBuild / scalaVersion := "3.3.7"
ThisBuild / organization := "local.runeworkshop"
ThisBuild / version := "0.1.0"

val runtimeDependencies = Seq(
  "org.typelevel" %% "cats-effect" % "3.5.7",
  "org.http4s" %% "http4s-ember-server" % "0.23.30",
  "org.http4s" %% "http4s-dsl" % "0.23.30",
  "org.http4s" %% "http4s-circe" % "0.23.30",
  "io.circe" %% "circe-parser" % "0.14.10",
  "io.circe" %% "circe-generic" % "0.14.10",
  "org.postgresql" % "postgresql" % "42.7.9",
  "org.typelevel" %% "munit-cats-effect" % "2.0.0" % Test
)

lazy val stageConvoy = taskKey[File]("Package the convoy service with its own runtime classpath")

lazy val root = project.in(file("."))
  .aggregate(convoy)
  .settings(libraryDependencies ++= runtimeDependencies)

lazy val convoy = project.in(file("convoy")).settings(
  name := "rune-convoy-service",
  libraryDependencies ++= runtimeDependencies,
  Compile / unmanagedSources ++= {
    val framework = baseDirectory.value.getParentFile / "src" / "main" / "scala" / "services" / "system" / "api"
    Seq("APIMessage.scala", "APIMessageRouter.scala", "Endpoint.scala", "LocalMessageClient.scala",
      "DepartureSelection.scala").map(framework / _)
  },
  Compile / mainClass := Some("services.convoy.ConvoyMain"),
  Compile / run / fork := true,
  stageConvoy := {
    val jars = (Runtime / fullClasspathAsJars).value.files
    val output = java.nio.file.Files.createTempDirectory(target.value.toPath, "convoy-service-").toFile
    val lib = output / "lib"
    IO.createDirectory(lib)
    jars.foreach(jar => IO.copyFile(jar, lib / jar.getName))
    streams.value.log.info(s"Convoy distribution: ${output.getAbsolutePath}")
    output
  }
)
