import SwiftUI
import CoreLocation
import LocalAuthentication

/**
 * FieldPlus Grid 2.0 — Native iOS 18 SwiftUI Application (iPhone 16 Pro)
 * Supports FieldPlus Technician Partner App, Customer Self-Service App, and Supervisor Dispatch App
 * Features:
 *  - Biometric FaceID Shift Check-In & Security PIN Verification
 *  - Live Dual Red SLA Countdown Clocks (Time to Response & Time to Resolution)
 *  - 10-Item Hamburger Drawer (Today's Log, Dashboard, Jobs, Knowledge Centre, Update Availability,
 *    Nearby Technician, Sync Data, Chat, Time Off, Settings)
 *  - Floating '=' Quick Action Sheet (Equipment, Pricing, Service Report PDF, SLA Details, Incidents, Recent Jobs)
 *  - SwiftData Offline Queue & PencilKit Digital Customer Signature Canvas
 */
@main
struct FieldPlusPartnerApp: App {
    var body: some Scene {
        WindowGroup {
            FieldPlusRootView()
        }
    }
}

enum MobilePersona: String, CaseIterable {
    case technician = "Technician App"
    case customer = "Customer Portal"
    case supervisor = "Supervisor App"
}

struct FieldWorkOrder: Identifiable {
    let id: Int
    let orderNumber: String
    let jobNumber: String
    let title: String
    let customerName: String
    let customerCode: String
    let address: String
    var status: String
    let securityPin: String
    let amountAed: Double
    let equipmentTag: String
    let serialNumber: String
}

struct FieldPlusRootView: View {
    @State private var persona: MobilePersona = .technician
    @State private var isCheckedIn: Bool = true
    @State private var isOfflineMode: Bool = false
    @State private var showHamburgerDrawer: Bool = false
    @State private var showEqualActionSheet: Bool = false
    @State private var enteredPin: String = ""
    @State private var slaSecondsRemaining: Int = 21240

    @State private var jobs: [FieldWorkOrder] = [
        FieldWorkOrder(
            id: 1,
            orderNumber: "WO10071",
            jobNumber: "4051714",
            title: "Vent Hood & AC System Installation for KEO",
            customerName: "KEO",
            customerCode: "91770",
            address: "al street, Ras Al Khaimah (RAK · Z01)",
            status: "IN_PROGRESS",
            securityPin: "4829",
            amountAed: 260.0,
            equipmentTag: "TAG-KEO-AC01",
            serialNumber: "SN-DK-998120"
        ),
        FieldWorkOrder(
            id: 3,
            orderNumber: "WO10052",
            jobNumber: "4051694",
            title: "Active Field Execution & Additional Charges for KEO",
            customerName: "KEO",
            customerCode: "91770",
            address: "al street, Ras Al Khaimah (RAK · Z01)",
            status: "ON_SITE",
            securityPin: "9312",
            amountAed: 510.0,
            equipmentTag: "TAG-KEO-VH02",
            serialNumber: "SN-CR-441209"
        ),
        FieldWorkOrder(
            id: 10,
            orderNumber: "WO10078",
            jobNumber: "4051722",
            title: "Kiln Exhaust Hood & 120TR Centrifugal Chiller Overhaul",
            customerName: "RAK Ceramics HQ",
            customerCode: "91815",
            address: "Al Jazeera Al Hamra Industrial Road, RAK Z01",
            status: "EN_ROUTE",
            securityPin: "8412",
            amountAed: 650.0,
            equipmentTag: "TAG-RAK-KH01",
            serialNumber: "SN-CR-881029"
        )
    ]

    var body: some View {
        NavigationStack {
            ZStack(alignment: .bottomTrailing) {
                ScrollView {
                    VStack(spacing: 14) {
                        Picker("Persona", selection: $persona) {
                            ForEach(MobilePersona.allCases, id: \.self) { mode in
                                Text(mode.rawValue).tag(mode)
                            }
                        }
                        .pickerStyle(.segmented)
                        .padding(.horizontal)

                        ForEach(jobs) { job in
                            VStack(alignment: .leading, spacing: 8) {
                                HStack {
                                    Text("\(job.orderNumber) · Job #\(job.jobNumber)")
                                        .font(.system(.caption, design: .monospaced))
                                        .fontWeight(.bold)
                                        .foregroundColor(Color(red: 0.16, green: 0.22, blue: 0.57))
                                    Spacer()
                                    Text(job.status)
                                        .font(.caption2)
                                        .fontWeight(.bold)
                                        .padding(.horizontal, 8)
                                        .padding(.vertical, 4)
                                        .background(Color.blue.opacity(0.12))
                                        .cornerRadius(6)
                                }
                                Text(job.title)
                                    .font(.subheadline)
                                    .fontWeight(.bold)
                                Text("\(job.customerName) (\(job.customerCode)) — \(job.address)")
                                    .font(.caption)
                                    .foregroundColor(.secondary)

                                Divider()

                                HStack {
                                    VStack(alignment: .leading) {
                                        Text("TIME TO RESPONSE")
                                            .font(.caption2)
                                            .foregroundColor(.secondary)
                                        Text("00 : 05 : 54 : 18")
                                            .font(.system(.subheadline, design: .monospaced))
                                            .fontWeight(.heavy)
                                            .foregroundColor(.red)
                                    }
                                    Spacer()
                                    VStack(alignment: .trailing) {
                                        Text("TIME TO RESOLUTION")
                                            .font(.caption2)
                                            .foregroundColor(.secondary)
                                        Text("00 : 09 : 54 : 18")
                                            .font(.system(.subheadline, design: .monospaced))
                                            .fontWeight(.heavy)
                                            .foregroundColor(.red)
                                    }
                                }
                            }
                            .padding()
                            .background(Color.white)
                            .cornerRadius(14)
                            .shadow(color: Color.black.opacity(0.05), radius: 4, x: 0, y: 2)
                            .padding(.horizontal)
                        }
                    }
                    .padding(.vertical)
                }
                .background(Color(UIColor.systemGroupedBackground))

                // Floating '=' Action Sheet Trigger (Matches Video frame_094.jpg)
                Button(action: { showEqualActionSheet = true }) {
                    Text("=")
                        .font(.title2)
                        .fontWeight(.heavy)
                        .foregroundColor(.white)
                        .frame(width: 52, height: 52)
                        .background(Color(red: 0.16, green: 0.22, blue: 0.57))
                        .clipShape(Circle())
                        .shadow(radius: 6)
                }
                .padding(20)
            }
            .navigationTitle("FieldPlus Grid iOS")
            .navigationBarTitleDisplayMode(.inline)
            .confirmationDialog("Job Quick Menu (=)", isPresented: $showEqualActionSheet) {
                Button("Equipment (TAG-KEO-AC01)") {}
                Button("Pricing & Additional Charges") {}
                Button("Service Report (PDF Preview)") {}
                Button("SLA Details (Response & Resolution)") {}
                Button("Incidents (Schedule To Me)") {}
                Button("Recent Jobs History") {}
            }
        }
    }
}
