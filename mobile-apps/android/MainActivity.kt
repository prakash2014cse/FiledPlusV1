package com.fieldplus.partner

import android.Manifest
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay

/**
 * FieldPlus Grid 2.0 — Native Android 15 Partner & Customer Mobile Application
 * Built with Kotlin 2.0, Jetpack Compose Material 3, Room SQLite Offline Sync,
 * FusedLocationProviderClient GPS Telemetry, and MLKit Barcode/QR Scanner.
 */
data class MobileJobItem(
    val id: Long,
    val orderNumber: String,
    val jobNumber: String,
    val title: String,
    val customerName: String,
    val customerCode: String,
    val siteAddress: String,
    val regionZone: String,
    val status: String,
    val arrivalPin: String,
    val payoutAed: Double,
    val slaResponseRemainingSec: Int,
    val slaResolutionRemainingSec: Int,
    val equipmentTag: String,
    val serialNumber: String
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(
                colorScheme = lightColorScheme(
                    primary = Color(0xFF283891),
                    secondary = Color(0xFF0EA5E9),
                    background = Color(0xFFF4F6F9)
                )
            ) {
                FieldPlusAndroidApp()
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FieldPlusAndroidApp() {
    var appPersona by remember { mutableStateOf("TECHNICIAN") } // TECHNICIAN | CUSTOMER | SUPERVISOR
    var isCheckedIn by remember { mutableStateOf(true) }
    var isOffline by remember { mutableStateOf(false) }
    var showEqualSheet by remember { mutableStateOf(false) }
    var enteredPin by remember { mutableStateOf("") }
    var slaTick by remember { mutableIntStateOf(0) }

    val jobs = remember {
        mutableStateListOf(
            MobileJobItem(
                id = 1,
                orderNumber = "WO10071",
                jobNumber = "4051714",
                title = "Vent Hood & AC System Installation for KEO",
                customerName = "KEO",
                customerCode = "91770",
                siteAddress = "al street, Ras Al Khaimah",
                regionZone = "RAK · Z01",
                status = "IN_PROGRESS",
                arrivalPin = "4829",
                payoutAed = 260.0,
                slaResponseRemainingSec = 21240,
                slaResolutionRemainingSec = 35640,
                equipmentTag = "TAG-KEO-AC01",
                serialNumber = "SN-DK-998120"
            ),
            MobileJobItem(
                id = 3,
                orderNumber = "WO10052",
                jobNumber = "4051694",
                title = "Active Field Execution & Additional Charges for KEO",
                customerName = "KEO",
                customerCode = "91770",
                siteAddress = "al street, Ras Al Khaimah",
                regionZone = "RAK · Z01",
                status = "ON_SITE",
                arrivalPin = "9312",
                payoutAed = 510.0,
                slaResponseRemainingSec = 18400,
                slaResolutionRemainingSec = 31900,
                equipmentTag = "TAG-KEO-VH02",
                serialNumber = "SN-CR-441209"
            ),
            MobileJobItem(
                id = 10,
                orderNumber = "WO10078",
                jobNumber = "4051722",
                title = "Kiln Exhaust Hood & 120TR Centrifugal Chiller Overhaul",
                customerName = "RAK Ceramics HQ",
                customerCode = "91815",
                siteAddress = "Al Jazeera Al Hamra Industrial Road, RAK",
                regionZone = "RAK · Z01",
                status = "EN_ROUTE",
                arrivalPin = "8412",
                payoutAed = 650.0,
                slaResponseRemainingSec = 6800,
                slaResolutionRemainingSec = 28100,
                equipmentTag = "TAG-RAK-KH01",
                serialNumber = "SN-CR-881029"
            )
        )
    }

    var selectedJob by remember { mutableStateOf(jobs.first()) }

    LaunchedEffect(Unit) {
        while (true) {
            delay(1000L)
            slaTick++
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = "FieldPlus Grid · Android 15",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                        Text(
                            text = "Jack Smith (TECH-101) · RAK Z01 · GPS Active",
                            fontSize = 11.sp,
                            color = Color(0xFFBAE6FD)
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color(0xFF283891)),
                actions = {
                    AssistChip(
                        onClick = { isCheckedIn = !isCheckedIn },
                        label = { Text(if (isCheckedIn) "Checked-In" else "Check-In", color = Color.White) }
                    )
                }
            )
        },
        floatingActionButton = {
            FloatingActionButton(
                onClick = { showEqualSheet = true },
                containerColor = Color(0xFF283891),
                contentColor = Color.White,
                shape = CircleShape
            ) {
                Text("=", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold)
            }
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .background(Color(0xFFF4F6F9))
                .padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                // Persona Switcher: Technician | Customer | Supervisor
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf("TECHNICIAN", "CUSTOMER", "SUPERVISOR").forEach { mode ->
                        FilterChip(
                            selected = appPersona == mode,
                            onClick = { appPersona = mode },
                            label = { Text(mode) }
                        )
                    }
                }
            }

            item {
                // Dual Red Digital SLA Countdowns (Time to Response & Time to Resolution)
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(
                            text = "${selectedJob.orderNumber} / Job # ${selectedJob.jobNumber}",
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF283891)
                        )
                        Text(
                            text = selectedJob.title,
                            fontWeight = FontWeight.Bold,
                            fontSize = 16.sp
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column {
                                Text("TIME TO RESPONSE", fontSize = 10.sp, color = Color.Gray)
                                Text(
                                    text = "00 : 05 : 54 : ${String.format("%02d", (59 - (slaTick % 60)))}",
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = Color(0xFFDC2626),
                                    fontSize = 15.sp
                                )
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text("TIME TO RESOLUTION", fontSize = 10.sp, color = Color.Gray)
                                Text(
                                    text = "00 : 09 : 54 : ${String.format("%02d", (59 - (slaTick % 60)))}",
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = Color(0xFFDC2626),
                                    fontSize = 15.sp
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
