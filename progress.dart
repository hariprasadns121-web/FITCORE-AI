import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:fl_chart/fl_chart.dart';
import '../main.dart';

class ProgressScreen extends StatelessWidget {
  const ProgressScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = Provider.of<FitnessStateProvider>(context);

    // Mock history matches app.js structure, incorporating today's logged data
    final double weight = state.weight;
    final List<Map<String, dynamic>> mockWeightHistory = [
      {"date": "07-03", "weight": weight + 1.2},
      {"date": "07-04", "weight": weight + 1.0},
      {"date": "07-05", "weight": weight + 0.7},
      {"date": "07-06", "weight": weight + 0.5},
      {"date": "07-07", "weight": weight + 0.3},
      {"date": "07-08", "weight": weight + 0.1},
      {"date": "Today", "weight": weight},
    ];

    final List<Map<String, dynamic>> mockIntakeHistory = [
      {"date": "07-03", "cals": 2450.0, "protein": 140.0, "water": 2.2, "sleep": 7.5},
      {"date": "07-04", "cals": 2600.0, "protein": 155.0, "water": 2.8, "sleep": 8.0},
      {"date": "07-05", "cals": 2350.0, "protein": 130.0, "water": 2.0, "sleep": 7.0},
      {"date": "07-06", "cals": 2550.0, "protein": 160.0, "water": 3.0, "sleep": 8.5},
      {"date": "07-07", "cals": 2500.0, "protein": 148.0, "water": 2.6, "sleep": 8.0},
      {"date": "07-08", "cals": 2480.0, "protein": 150.0, "water": 2.5, "sleep": 7.5},
      {
        "date": "Today",
        "cals": state.caloriesConsumed.toDouble(),
        "protein": state.proteinConsumed.toDouble(),
        "water": state.waterConsumed,
        "sleep": state.sleepLogged
      },
    ];

    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [Color(0xFF0F111E), Color(0xFF06070A)],
          ),
        ),
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16.0),
          children: [
            // Summary card
            _buildSummaryReportCard(state, mockIntakeHistory),
            const SizedBox(height: 20),

            // Charts Grid
            _buildChartSection(
              title: "Weight Progress Trend (kg)",
              chart: _buildLineChart(
                spots: List.generate(
                  mockWeightHistory.length,
                  (i) => FlSpot(i.toDouble(), mockWeightHistory[i]["weight"]),
                ),
                color: const Color(0xFF00F2FE),
                minY: weight - 2,
                maxY: weight + 3,
              ),
            ),
            const SizedBox(height: 16),

            _buildChartSection(
              title: "Calorie Intake Consistency (kcal)",
              chart: _buildLineChart(
                spots: List.generate(
                  mockIntakeHistory.length,
                  (i) => FlSpot(i.toDouble(), mockIntakeHistory[i]["cals"]),
                ),
                color: const Color(0xFF7F00FF),
                minY: 1500,
                maxY: 3500,
              ),
            ),
            const SizedBox(height: 20),

            // History Tracker list
            _buildHistoryLogs(mockIntakeHistory),
            const SizedBox(height: 20),
          ],
        ),
      ),
    );
  }

  Widget _buildSummaryReportCard(FitnessStateProvider state, List<Map<String, dynamic>> history) {
    // Average protein consistency check
    final double avgProtein = history.map((e) => e["protein"] as double).reduce((a, b) => a + b) / history.length;
    final double proteinPercentage = (avgProtein / state.proteinTarget) * 100;
    
    // Count workouts
    int workoutsCount = 4;
    if (state.workoutCompleted) workoutsCount++;

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF10121E).withOpacity(0.6),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0xFF00F2FE).withOpacity(0.12)),
        boxShadow: [
          BoxShadow(color: Colors.black.withOpacity(0.3), blurRadius: 10, offset: const Offset(0, 5))
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.between,
            children: [
              const Text("WEEKLY REPORT CARD", style: TextStyle(color: Color(0xFF00F2FE), fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.0)),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(color: Colors.purple.withOpacity(0.15), borderRadius: BorderRadius.circular(6)),
                child: const Text("Consistency: 92%", style: TextStyle(color: Colors.purpleAccent, fontSize: 10, fontWeight: FontWeight.bold)),
              )
            ],
          ),
          const SizedBox(height: 12),
          Text(
            "This Week: $workoutsCount/7 Workouts",
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white),
          ),
          const SizedBox(height: 4),
          Text(
            "Protein Consistency: ${proteinPercentage.round()}% hit target (${avgProtein.round()}g / ${state.proteinTarget}g)",
            style: const TextStyle(color: Colors.grey, fontSize: 12),
          ),
          const SizedBox(height: 14),
          const Divider(color: Colors.white10),
          const SizedBox(height: 6),
          const Row(
            children: [
              Icon(Icons.insights, color: Color(0xFF00F2FE), size: 16),
              SizedBox(width: 8),
              Expanded(
                child: Text(
                  "AI Coach: 'Progressive deloading from joint load squats has sped recovery. Weight is trending downwards in line with lean muscle rebuild targets.'",
                  style: TextStyle(color: Colors.grey, fontSize: 11, fontStyle: FontStyle.italic, height: 1.3),
                ),
              )
            ],
          )
        ],
      ),
    );
  }

  Widget _buildChartSection({required String title, required Widget chart}) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF10121E).withOpacity(0.5),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white05),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white)),
          const SizedBox(height: 20),
          SizedBox(height: 160, child: chart),
        ],
      ),
    );
  }

  Widget _buildLineChart({required List<FlSpot> spots, required Color color, required double minY, required double maxY}) {
    return LineChart(
      LineChartData(
        minY: minY,
        maxY: maxY,
        gridData: const FlGridData(show: false),
        titlesData: const FlTitlesData(
          rightTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
          topTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
          leftTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
          bottomTitles: AxisTitles(
            sideTitles: SideTitles(
              showTitles: true,
              reservedSize: 22,
              interval: 1,
            ),
          ),
        ),
        borderData: FlBorderData(show: false),
        lineBarsData: [
          LineChartBarData(
            spots: spots,
            isCurved: true,
            color: color,
            barWidth: 3,
            dotData: const FlDotData(show: true),
            belowBarData: BarAreaData(
              show: true,
              color: color.withOpacity(0.08),
            ),
          )
        ],
      ),
    );
  }

  Widget _buildHistoryLogs(List<Map<String, dynamic>> history) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF10121E).withOpacity(0.5),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white05),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text("DATED LOGS HISTORY", style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white)),
          const SizedBox(height: 12),
          ListView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: history.length,
            itemBuilder: (context, idx) {
              final log = history[history.length - 1 - idx];
              final double water = log["water"] as double;
              final double sleep = log["sleep"] as double;
              final double cals = log["cals"] as double;
              final double protein = log["protein"] as double;

              if (cals == 0 && protein == 0) {
                return const SizedBox.shrink();
              }

              return Container(
                padding: const EdgeInsets.symmetric(vertical: 10),
                border: const Border(bottom: BorderSide(color: Colors.white05, width: 0.5)),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.between,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(log["date"], style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Colors.white)),
                        const SizedBox(height: 4),
                        Text(
                          "Water: ${water.toStringAsFixed(1)}L • Sleep: ${sleep.toStringAsFixed(1)} hrs",
                          style: const TextStyle(color: Colors.grey, fontSize: 11),
                        ),
                      ],
                    ),
                    Text(
                      "${cals.round()} kcal | ${protein.round()}g Pro",
                      style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13, color: Color(0xFF00F2FE)),
                    ),
                  ],
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}
