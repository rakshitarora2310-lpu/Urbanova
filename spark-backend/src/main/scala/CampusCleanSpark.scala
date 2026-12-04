
import org.apache.spark.sql.SparkSession
import org.apache.spark.sql.functions._

import java.nio.charset.StandardCharsets
import java.nio.file.{Files, Paths}

object CampusCleanSpark {

  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName("CampusClean Waste Analytics")
      .master("local[*]")
      .config("spark.sql.shuffle.partitions", "2")
      .getOrCreate()

    spark.sparkContext.setLogLevel("ERROR")

    try {

      val csvPath = "spark-backend/data/waste_data.csv"

      val wasteData = spark.read
        .option("header", "true")
        .option("inferSchema", "true")
        .csv(csvPath)

      println("\n===== CAMPUSCLEAN: 17 AREA WASTE DATA =====")

      wasteData.show(20, false)

      val areaAnalytics = wasteData
        .withColumn(
          "recoveryRate",
          round(col("recovered") / col("recyclable") * 100, 2)
        )

      val summary = areaAnalytics
        .agg(
          count("*").as("totalAreas"),
          round(sum("dailyWaste"), 2).as("totalDailyWaste"),
          round(sum("recyclable"), 2).as("totalRecyclable"),
          round(sum("recovered"), 2).as("totalRecovered"),
          round(
            sum("recovered") / sum("recyclable") * 100,
            2
          ).as("overallRecoveryRate")
        )

      println("\n===== CITY WIDE SPARK ANALYTICS =====")

      summary.show(false)

      println("\n===== HIGH WASTE AREAS =====")

      areaAnalytics
        .filter(col("dailyWaste") >= 9.0)
        .orderBy(desc("dailyWaste"))
        .select("area", "dailyWaste", "recyclable", "recovered")
        .show(false)

      println("\n===== AREA WISE RECOVERY PERFORMANCE =====")

      areaAnalytics
        .select("area", "recyclable", "recovered", "recoveryRate")
        .orderBy(desc("recoveryRate"))
        .show(false)

      val summaryJson = summary.toJSON.collect().head

      val areasJson = areaAnalytics.toJSON.collect().mkString(",")

      val finalJson =
        s"""{"summary":$summaryJson,"areas":[$areasJson]}"""

      val outputPath = Paths.get(
        "public",
        "data",
        "waste-analytics.json"
      )

      Files.createDirectories(outputPath.getParent)

      Files.write(
        outputPath,
        finalJson.getBytes(StandardCharsets.UTF_8)
      )

      println("\n===== JSON OUTPUT GENERATED =====")
      println(outputPath.toAbsolutePath)

    } finally {
      spark.stop()
    }
  }
}
