
ThisBuild / version := "1.0.0"

ThisBuild / scalaVersion := "2.13.18"

lazy val root = (project in file("."))
  .settings(
    name := "CampusClean-Spark",

    libraryDependencies ++= Seq(
      "org.apache.spark" %% "spark-sql" % "4.3.0"
    ),

    Compile / scalaSource :=
      baseDirectory.value / "spark-backend" / "src" / "main" / "scala",

    Compile / run / fork := true
  )
