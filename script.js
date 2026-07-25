/* ==========================================================================
   MUNDKAR GROUP — Real Estate Developer ERP & CRM
   script.js — configuration-driven application engine
   All data is stored locally in the browser via localStorage.
   No sample / demo / dummy records are seeded anywhere in this file.
   ========================================================================== */

(function(){
"use strict";

/* ============================== FIREBASE INIT ============================
   Shared cloud workspace for Mundkar Realty.
   Only accounts added by the Admin under Firebase Authentication can sign in.
   All records are stored in Cloud Firestore and sync live to every signed-in
   team member — nobody outside the team can read or write this data.
   ========================================================================== */

const firebaseConfig = {
  apiKey: "AIzaSyCZNdGZsiQifNkfcB_VzdzQCZwO3FEYFh4",
  authDomain: "mundkar-group.firebaseapp.com",
  projectId: "mundkar-group",
  storageBucket: "mundkar-group.firebasestorage.app",
  messagingSenderId: "56478702214",
  appId: "1:56478702214:web:66aa92e989bcd356350f07",
  measurementId: "G-ZYD4NTJBLD"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Lets the app keep working (viewing recently-loaded data, and queuing new
// entries) even with a weak or missing connection — everything queued while
// offline syncs automatically the moment the connection comes back.
db.enablePersistence({ synchronizeTabs: true }).catch((err)=>{
  if(err.code === "failed-precondition"){
    console.warn("Offline persistence only works in one browser tab at a time.");
  } else if(err.code === "unimplemented"){
    console.warn("This browser doesn't support offline persistence.");
  }
});

/* ============================== CONSTANTS ============================== */

const DEFAULT_ROLES = [
  "Chairman / Owner","Director","Project Manager","Sales Manager","Sales Executive",
  "Accountant","Site Engineer","Purchase Manager","HR Manager","Customer","Admin"
];

const UNIT_TYPES = ["1 RK","1 BHK","2 BHK","3 BHK","4 BHK","Penthouse","Shop","Office","Parking"];
const PAYMENT_MODE = ["Cash","Cheque","Bank Transfer","UPI","Card","Online"];
const STATUS_LEAD = ["New","Contacted","Site Visit Scheduled","Negotiation","Converted","Lost"];
const QTY_UNITS = ["Bags","Kg","Tons","Nos","Litres","Sq.ft","Cu.ft","Meters"];

function f(name,label,type,extra){ return Object.assign({name,label,type},extra||{}); }

const keyMap = {}; // key -> { mod, sec } — populated right after NAV is defined below

/* ============================== NAV / MODULE CONFIG ===================== */

const NAV = [
  { id:"dashboard", label:"Dashboard", icon:"◆", kind:"dashboard" },

  { id:"leads", label:"Lead Management", icon:"◈", kind:"group", sections:[
    { id:"newlead", label:"New Lead", fields:[
      f("leadName","Lead Name","text",{required:true}),
      f("phone","Phone Number","tel",{required:true}),
      f("email","Email","email"),
      f("source","Lead Source","text"),
      f("projectInterest","Project Interested In","text"),
      f("budget","Budget (₹)","number"),
      f("assignedTo","Assigned To","text"),
      f("status","Status","select",{options:STATUS_LEAD, required:true}),
      f("leadDate","Lead Date","date",{required:true}),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"followup", label:"Follow Up", fields:[
      f("leadRef","Lead","select-ref",{ref:"leads__newlead", refLabel:["leadName","phone"], required:true}),
      f("followupDate","Follow-up Date","date",{required:true}),
      f("mode","Mode","select",{options:["Call","Email","WhatsApp","Site Visit","In Person"]}),
      f("nextFollowupDate","Next Follow-up Date","date"),
      f("doneBy","Done By","text"),
      f("remarks","Remarks / Notes","textarea"),
    ]},
    { id:"source", label:"Lead Source", fields:[
      f("sourceName","Source Name","text",{required:true}),
      f("sourceType","Source Type","select",{options:["Online","Offline","Referral","Channel Partner","Walk-in","Advertisement"]}),
      f("contactPerson","Contact Person","text"),
      f("phone","Phone","tel"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"sitevisit", label:"Site Visit", fields:[
      f("leadRef","Lead","select-ref",{ref:"leads__newlead", refLabel:["leadName","phone"], required:true}),
      f("visitDate","Visit Date","date",{required:true}),
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"]}),
      f("accompaniedBy","Accompanied By","text"),
      f("feedback","Feedback","textarea"),
    ]},
    { id:"status", label:"Lead Status", fields:[
      f("leadRef","Lead","select-ref",{ref:"leads__newlead", refLabel:["leadName","phone"], required:true}),
      f("status","New Status","select",{options:STATUS_LEAD, required:true}),
      f("updatedBy","Updated By","text"),
      f("statusDate","Date","date"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"conversion", label:"Lead Conversion", fields:[
      f("leadRef","Lead","select-ref",{ref:"leads__newlead", refLabel:["leadName","phone"], required:true}),
      f("customerName","Customer Name","text",{required:true}),
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"]}),
      f("conversionDate","Conversion Date","date"),
      f("bookingAmount","Booking Amount (₹)","number"),
    ]},
  ]},

  { id:"customers", label:"Customer CRM", icon:"◈", kind:"group", sections:[
    { id:"master", label:"Customer Master", fields:[
      f("customerName","Customer Name","text",{required:true}),
      f("phone","Phone","tel",{required:true}),
      f("email","Email","email"),
      f("address","Address","textarea"),
      f("panNo","PAN Number","text"),
      f("aadharNo","Aadhar Number","text"),
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"]}),
      f("kycStatus","KYC Status","select",{options:["Pending","Submitted","Verified","Rejected"]}),
    ]},
    { id:"documents", label:"Customer Documents", fields:[
      f("customerRef","Customer","select-ref",{ref:"customers__master", refLabel:["customerName","phone"], required:true}),
      f("docType","Document Type","select",{options:["PAN Card","Aadhar Card","Passport","Address Proof","Income Proof","Bank Statement","Photograph","Other"]}),
      f("docNumber","Document Number","text"),
      f("uploadDate","Date","date"),
      f("file","Attach File","file"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"communication", label:"Communication History", fields:[
      f("customerRef","Customer","select-ref",{ref:"customers__master", refLabel:["customerName","phone"], required:true}),
      f("date","Date","date",{required:true}),
      f("mode","Mode","select",{options:["Call","Email","WhatsApp","Meeting","Letter"]}),
      f("subject","Subject","text"),
      f("summary","Summary","textarea"),
      f("handledBy","Handled By","text"),
    ]},
    { id:"support", label:"Customer Support", fields:[
      f("customerRef","Customer","select-ref",{ref:"customers__master", refLabel:["customerName","phone"], required:true}),
      f("ticketSubject","Ticket Subject","text",{required:true}),
      f("category","Category","select",{options:["Payment Query","Documentation","Construction Update","Complaint","Possession","Other"]}),
      f("priority","Priority","select",{options:["Low","Medium","High","Urgent"]}),
      f("status","Status","select",{options:["Open","In Progress","Resolved","Closed"]}),
      f("raisedDate","Raised Date","date"),
      f("resolvedDate","Resolved Date","date"),
      f("remarks","Remarks","textarea"),
    ]},
  ]},

  { id:"projects", label:"Projects Management", icon:"◈", kind:"group", sections:[
    { id:"master", label:"Project Master", fields:[
      f("projectName","Project Name","text",{required:true}),
      f("location","Location","text"),
      f("projectType","Project Type","select",{options:["Residential","Commercial","Mixed Use","Township"]}),
      f("totalArea","Total Area (sq.ft)","number"),
      f("startDate","Start Date","date"),
      f("endDate","Expected Completion","date"),
      f("reraNo","RERA Registration No.","text"),
      f("status","Status","select",{options:["Planning","Under Construction","Completed","On Hold"]}),
    ]},
    { id:"tower", label:"Tower Master", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("towerName","Tower Name","text",{required:true}),
      f("totalFloors","Total Floors","number"),
      f("status","Status","select",{options:["Planning","Under Construction","Completed"]}),
    ]},
    { id:"wing", label:"Wing Master", fields:[
      f("towerRef","Tower","select-ref",{ref:"projects__tower", refLabel:["towerName"], required:true}),
      f("wingName","Wing Name","text",{required:true}),
      f("unitsPerFloor","Units per Floor","number"),
    ]},
    { id:"floor", label:"Floor Master", fields:[
      f("towerRef","Tower","select-ref",{ref:"projects__tower", refLabel:["towerName"]}),
      f("wingRef","Wing","select-ref",{ref:"projects__wing", refLabel:["wingName"]}),
      f("floorNumber","Floor Number","text",{required:true}),
      f("floorType","Floor Type","select",{options:["Podium","Typical","Terrace","Stilt","Basement"]}),
    ]},
    { id:"unit", label:"Unit Master", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("towerRef","Tower","select-ref",{ref:"projects__tower", refLabel:["towerName"]}),
      f("floorRef","Floor","select-ref",{ref:"projects__floor", refLabel:["floorNumber"]}),
      f("unitNo","Unit No.","text",{required:true}),
      f("unitType","Unit Type","select",{options:UNIT_TYPES}),
      f("carpetArea","Carpet Area (sq.ft)","number"),
      f("builtUpArea","Built-up Area (sq.ft)","number"),
      f("rate","Rate per sq.ft (₹)","number"),
      f("status","Status","select",{options:["Available","Booked","Sold","Blocked"]}),
    ]},
  ]},

  { id:"inventory", label:"Inventory Management", icon:"◈", kind:"group", sections:[
    { id:"flat", label:"Flat Inventory", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("unitNo","Flat No.","text",{required:true}),
      f("flatType","Flat Type","select",{options:UNIT_TYPES}),
      f("area","Area (sq.ft)","number"),
      f("rate","Rate (₹/sq.ft)","number"),
      f("status","Status","select",{options:["Available","Booked","Sold","Blocked"]}),
    ]},
    { id:"shop", label:"Shop Inventory", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("shopNo","Shop No.","text",{required:true}),
      f("area","Area (sq.ft)","number"),
      f("rate","Rate (₹/sq.ft)","number"),
      f("status","Status","select",{options:["Available","Booked","Sold","Blocked"]}),
    ]},
    { id:"parking", label:"Parking Inventory", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("parkingNo","Parking No.","text",{required:true}),
      f("parkingType","Type","select",{options:["Two Wheeler","Four Wheeler","Covered","Open"]}),
      f("status","Status","select",{options:["Available","Booked","Sold","Blocked"]}),
    ]},
    { id:"availability", label:"Availability Status", fields:[
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"], required:true}),
      f("availabilityStatus","Availability Status","select",{options:["Available","Held","Booked","Sold","Blocked"]}),
      f("lastUpdated","Last Updated","date"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"bookingstatus", label:"Booking Status", fields:[
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"], required:true}),
      f("bookingStatusValue","Booking Status","select",{options:["Not Booked","Provisionally Booked","Booked","Cancelled"]}),
      f("customerRef","Customer","select-ref",{ref:"customers__master", refLabel:["customerName","phone"]}),
      f("bookingDate","Booking Date","date"),
    ]},
  ]},

  { id:"booking", label:"Booking Management", icon:"◈", kind:"group", sections:[
    { id:"form", label:"Booking Form", fields:[
      f("customerRef","Customer","select-ref",{ref:"customers__master", refLabel:["customerName","phone"], required:true}),
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"], required:true}),
      f("bookingDate","Booking Date","date",{required:true}),
      f("bookingAmount","Booking Amount (₹)","number"),
      f("salesExecutive","Sales Executive","text"),
      f("paymentPlan","Payment Plan","select",{options:["Down Payment","Construction Linked","Time Linked","Subvention"]}),
    ]},
    { id:"allocation", label:"Unit Allocation", fields:[
      f("bookingRef","Booking","select-ref",{ref:"booking__form", refLabel:["bookingDate","bookingAmount"], required:true}),
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"]}),
      f("allocationDate","Allocation Date","date"),
      f("allocatedBy","Allocated By","text"),
    ]},
    { id:"approval", label:"Booking Approval", fields:[
      f("bookingRef","Booking","select-ref",{ref:"booking__form", refLabel:["bookingDate","bookingAmount"], required:true}),
      f("approvalStatus","Approval Status","select",{options:["Pending","Approved","Rejected"]}),
      f("approvedBy","Approved By","text"),
      f("approvalDate","Approval Date","date"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"agreement", label:"Agreement Tracking", fields:[
      f("bookingRef","Booking","select-ref",{ref:"booking__form", refLabel:["bookingDate","bookingAmount"], required:true}),
      f("agreementType","Agreement Type","select",{options:["Allotment Letter","Agreement for Sale","Sale Deed","Possession Letter"]}),
      f("agreementDate","Agreement Date","date"),
      f("registrationNo","Registration No.","text"),
      f("status","Status","select",{options:["Draft","Signed","Registered"]}),
    ]},
  ]},

  { id:"payments", label:"Payment Management", icon:"◈", kind:"group", sections:[
    { id:"schedule", label:"Payment Schedule", fields:[
      f("bookingRef","Booking","select-ref",{ref:"booking__form", refLabel:["bookingDate","bookingAmount"], required:true}),
      f("installmentNo","Installment No.","text",{required:true}),
      f("milestone","Milestone","text"),
      f("dueDate","Due Date","date"),
      f("amount","Amount (₹)","number"),
      f("status","Status","select",{options:["Pending","Due","Paid","Overdue"]}),
    ]},
    { id:"receipts", label:"Receipts", fields:[
      f("bookingRef","Booking","select-ref",{ref:"booking__form", refLabel:["bookingDate","bookingAmount"], required:true}),
      f("receiptNo","Receipt No.","text",{required:true}),
      f("date","Date","date",{required:true}),
      f("amount","Amount (₹)","number",{required:true}),
      f("mode","Mode of Payment","select",{options:PAYMENT_MODE}),
      f("receivedBy","Received By","text"),
    ]},
    { id:"outstanding", label:"Outstanding Amount", fields:[
      f("bookingRef","Booking","select-ref",{ref:"booking__form", refLabel:["bookingDate","bookingAmount"], required:true}),
      f("totalDue","Total Due (₹)","number"),
      f("totalPaid","Total Paid (₹)","number"),
      f("outstandingAmount","Outstanding (₹)","number"),
      f("dueDate","Next Due Date","date"),
    ]},
    { id:"demand", label:"Demand Letters", fields:[
      f("bookingRef","Booking","select-ref",{ref:"booking__form", refLabel:["bookingDate","bookingAmount"], required:true}),
      f("letterNo","Demand Letter No.","text",{required:true}),
      f("date","Date","date"),
      f("amount","Amount (₹)","number"),
      f("dueDate","Due Date","date"),
      f("status","Status","select",{options:["Sent","Acknowledged","Paid","Overdue"]}),
    ]},
    { id:"collection", label:"Collection Tracking", fields:[
      f("date","Date","date",{required:true}),
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("collectedAmount","Collected Amount (₹)","number",{required:true}),
      f("mode","Mode","select",{options:PAYMENT_MODE}),
      f("collectedBy","Collected By","text"),
    ]},
  ]},

  { id:"accounting", label:"Accounting & Finance", icon:"◈", kind:"group", sections:[
    { id:"cashbook", label:"Cash Book", fields:[
      f("date","Date","date",{required:true}),
      f("particulars","Particulars","text",{required:true}),
      f("voucherNo","Voucher No.","text"),
      f("debit","Debit (₹)","number"),
      f("credit","Credit (₹)","number"),
      f("balance","Balance (₹)","number"),
    ]},
    { id:"bankbook", label:"Bank Book", fields:[
      f("date","Date","date",{required:true}),
      f("bankName","Bank Name","text"),
      f("particulars","Particulars","text",{required:true}),
      f("chequeNo","Cheque / Ref No.","text"),
      f("debit","Debit (₹)","number"),
      f("credit","Credit (₹)","number"),
      f("balance","Balance (₹)","number"),
    ]},
    { id:"journal", label:"Journal Entries", fields:[
      f("date","Date","date",{required:true}),
      f("entryNo","Entry No.","text",{required:true}),
      f("accountDebit","Account Debited","text"),
      f("accountCredit","Account Credited","text"),
      f("amount","Amount (₹)","number"),
      f("narration","Narration","textarea"),
    ]},
    { id:"ledger", label:"Ledger", fields:[
      f("date","Date","date",{required:true}),
      f("accountName","Account Name","text",{required:true}),
      f("particulars","Particulars","text"),
      f("debit","Debit (₹)","number"),
      f("credit","Credit (₹)","number"),
      f("balance","Balance (₹)","number"),
    ]},
    { id:"pnl", label:"Profit & Loss", fields:[
      f("period","Period","text",{required:true, placeholder:"e.g. FY 2026-27 / Q1"}),
      f("income","Total Income (₹)","number"),
      f("expense","Total Expense (₹)","number"),
      f("netProfit","Net Profit / Loss (₹)","number"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"balancesheet", label:"Balance Sheet", fields:[
      f("period","As on Date / Period","text",{required:true}),
      f("assets","Total Assets (₹)","number"),
      f("liabilities","Total Liabilities (₹)","number"),
      f("equity","Owner's Equity (₹)","number"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"gst", label:"GST Reports", fields:[
      f("period","Return Period","text",{required:true, placeholder:"e.g. Jul 2026"}),
      f("gstin","GSTIN","text"),
      f("outputGst","Output GST (₹)","number"),
      f("inputGst","Input GST (₹)","number"),
      f("netGst","Net GST Payable (₹)","number"),
      f("filingStatus","Filing Status","select",{options:["Not Filed","Filed","Late Filed"]}),
    ]},
  ]},

  { id:"construction", label:"Construction Management", icon:"◈", kind:"group", sections:[
    { id:"dpr", label:"DPR (Daily Progress Report)", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("date","Report Date","date",{required:true}),
      f("workDone","Work Done Today","textarea"),
      f("laborCount","Labour Count","number"),
      f("materialUsed","Material Used","text"),
      f("weather","Weather Condition","select",{options:["Clear","Cloudy","Rain","Extreme Heat","Storm"]}),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"siteupdates", label:"Site Updates", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("date","Date","date"),
      f("updateType","Update Type","select",{options:["Milestone","Safety","Quality","Delay","General"]}),
      f("description","Description","textarea"),
      f("reportedBy","Reported By","text"),
    ]},
    { id:"contractorbills", label:"Contractor Bills", fields:[
      f("contractorName","Contractor Name","text",{required:true}),
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("billNo","Bill No.","text",{required:true}),
      f("billDate","Bill Date","date"),
      f("amount","Amount (₹)","number"),
      f("status","Status","select",{options:["Pending","Verified","Approved","Paid"]}),
    ]},
    { id:"workorders", label:"Work Orders", fields:[
      f("workOrderNo","Work Order No.","text",{required:true}),
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("contractorName","Contractor Name","text"),
      f("scope","Scope of Work","textarea"),
      f("startDate","Start Date","date"),
      f("endDate","End Date","date"),
      f("status","Status","select",{options:["Issued","In Progress","Completed","Terminated"]}),
    ]},
    { id:"progress", label:"Progress Tracking", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("milestone","Milestone","text",{required:true}),
      f("plannedDate","Planned Date","date"),
      f("actualDate","Actual Date","date"),
      f("percentComplete","% Complete","number"),
      f("status","Status","select",{options:["Not Started","In Progress","Completed","Delayed"]}),
    ]},
  ]},

  { id:"procurement", label:"Procurement & Materials", icon:"◈", kind:"group", sections:[
    { id:"vendor", label:"Vendor Management", fields:[
      f("vendorName","Vendor Name","text",{required:true}),
      f("category","Category","select",{options:["Cement","Steel","Electrical","Plumbing","Sanitary","Tiles","Paint","Hardware","Others"]}),
      f("contactPerson","Contact Person","text"),
      f("phone","Phone","tel"),
      f("email","Email","email"),
      f("gstin","GSTIN","text"),
      f("address","Address","textarea"),
    ]},
    { id:"po", label:"Purchase Orders", fields:[
      f("poNo","PO Number","text",{required:true}),
      f("vendorRef","Vendor","select-ref",{ref:"procurement__vendor", refLabel:["vendorName"]}),
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("date","PO Date","date"),
      f("items","Items","textarea"),
      f("totalAmount","Total Amount (₹)","number"),
      f("status","Status","select",{options:["Draft","Sent","Approved","Fulfilled","Cancelled"]}),
    ]},
    { id:"inward", label:"Material Inward", fields:[
      f("poRef","Purchase Order","select-ref",{ref:"procurement__po", refLabel:["poNo"]}),
      f("date","Date","date",{required:true}),
      f("materialName","Material Name","text",{required:true}),
      f("quantity","Quantity","number"),
      f("unit","Unit","select",{options:QTY_UNITS}),
      f("receivedBy","Received By","text"),
    ]},
    { id:"consumption", label:"Material Consumption", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("date","Date","date",{required:true}),
      f("materialName","Material Name","text",{required:true}),
      f("quantityUsed","Quantity Used","number"),
      f("unit","Unit","select",{options:QTY_UNITS}),
      f("consumedFor","Consumed For","text"),
    ]},
    { id:"stock", label:"Stock Register", fields:[
      f("materialName","Material Name","text",{required:true}),
      f("openingStock","Opening Stock","number"),
      f("inward","Inward Qty","number"),
      f("outward","Outward Qty","number"),
      f("closingStock","Closing Stock","number"),
      f("unit","Unit","select",{options:QTY_UNITS}),
    ]},
  ]},

  { id:"hr", label:"HR & Payroll", icon:"◈", kind:"group", sections:[
    { id:"employee", label:"Employee Master", fields:[
      f("empName","Employee Name","text",{required:true}),
      f("empCode","Employee Code","text",{required:true}),
      f("designation","Designation","text"),
      f("department","Department","select",{options:["Sales","Marketing","Accounts","Site / Construction","Procurement","HR","Admin","Management"]}),
      f("phone","Phone","tel"),
      f("email","Email","email"),
      f("joiningDate","Joining Date","date"),
      f("status","Status","select",{options:["Active","On Leave","Resigned","Terminated"]}),
    ]},
    { id:"attendance", label:"Attendance", fields:[
      f("empRef","Employee","select-ref",{ref:"hr__employee", refLabel:["empName","empCode"], required:true}),
      f("date","Date","date",{required:true}),
      f("status","Status","select",{options:["Present","Absent","Half Day","On Leave","Holiday"]}),
      f("inTime","In Time","text"),
      f("outTime","Out Time","text"),
    ]},
    { id:"salary", label:"Salary Processing", fields:[
      f("empRef","Employee","select-ref",{ref:"hr__employee", refLabel:["empName","empCode"], required:true}),
      f("month","Month","text",{required:true, placeholder:"e.g. July 2026"}),
      f("basic","Basic Pay (₹)","number"),
      f("allowances","Allowances (₹)","number"),
      f("deductions","Deductions (₹)","number"),
      f("netSalary","Net Salary (₹)","number"),
      f("status","Status","select",{options:["Pending","Processed","Paid"]}),
    ]},
    { id:"leave", label:"Leave Management", fields:[
      f("empRef","Employee","select-ref",{ref:"hr__employee", refLabel:["empName","empCode"], required:true}),
      f("leaveType","Leave Type","select",{options:["Casual","Sick","Earned","Unpaid","Maternity / Paternity"]}),
      f("fromDate","From Date","date"),
      f("toDate","To Date","date"),
      f("days","No. of Days","number"),
      f("status","Status","select",{options:["Pending","Approved","Rejected"]}),
      f("remarks","Remarks","textarea"),
    ]},
  ]},

  { id:"labour", label:"Labour Management", icon:"◈", kind:"group", sections:[
    { id:"attendance", label:"Labour Attendance", fields:[
      f("labourName","Labour Name","text",{required:true}),
      f("contractorName","Contractor Name","text"),
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("date","Date","date",{required:true}),
      f("status","Status","select",{options:["Present","Absent","Half Day"]}),
      f("shift","Shift","select",{options:["Day","Night"]}),
    ]},
    { id:"payments", label:"Labour Payments", fields:[
      f("labourName","Labour Name","text",{required:true}),
      f("contractorName","Contractor Name","text"),
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("date","Date","date",{required:true}),
      f("amount","Amount (₹)","number"),
      f("mode","Mode","select",{options:PAYMENT_MODE}),
    ]},
    { id:"contractortracking", label:"Contractor Labour Tracking", fields:[
      f("contractorName","Contractor Name","text",{required:true}),
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("date","Date","date"),
      f("totalLabour","Total Labour Count","number"),
      f("skilled","Skilled","number"),
      f("unskilled","Unskilled","number"),
    ]},
  ]},

  { id:"rera", label:"RERA Management", icon:"◈", kind:"group", sections:[
    { id:"registration", label:"Project Registration", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("reraNo","RERA Registration No.","text",{required:true}),
      f("registrationDate","Registration Date","date"),
      f("validTill","Valid Till","date"),
      f("status","Status","select",{options:["Applied","Registered","Renewed","Expired"]}),
    ]},
    { id:"documents", label:"RERA Documents", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("docType","Document Type","select",{options:["Title Deed","Layout Plan","Building Plan","NOC","Commencement Certificate","Other"]}),
      f("docNo","Document No.","text"),
      f("uploadDate","Upload Date","date"),
      f("file","Attach File","file"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"compliance", label:"Compliance Tracker", fields:[
      f("projectRef","Project","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("complianceItem","Compliance Item","text",{required:true}),
      f("dueDate","Due Date","date"),
      f("status","Status","select",{options:["Pending","In Progress","Completed","Overdue"]}),
      f("remarks","Remarks","textarea"),
    ]},
  ]},

  { id:"documents", label:"Document Management", icon:"◈", kind:"group", sections:[
    { id:"upload", label:"Upload Documents", kind:"form", fields:[
      f("docName","Document Name","text",{required:true}),
      f("category","Category","select",{options:["Legal","Financial","Project","Customer","HR","RERA","Other"]}),
      f("relatedTo","Related To","text"),
      f("uploadDate","Upload Date","date"),
      f("uploadedBy","Uploaded By","text"),
      f("file","Attach File","file"),
      f("notes","Notes","textarea"),
    ]},
    { id:"search", label:"Search Documents", kind:"search" },
    { id:"download", label:"Download Documents", kind:"download" },
  ]},

  { id:"reports", label:"Reports & Analytics", icon:"◆", kind:"reports", sections:[
    { id:"sales", label:"Sales Reports" },
    { id:"collection", label:"Collection Reports" },
    { id:"inventory", label:"Inventory Reports" },
    { id:"construction", label:"Construction Reports" },
    { id:"financial", label:"Financial Reports" },
  ]},

  { id:"settings", label:"Settings", icon:"⚙", kind:"settings", sections:[
    { id:"company", label:"Company Settings" },
    { id:"team", label:"Team Members" },
    { id:"roles", label:"User Roles" },
    { id:"permissions", label:"Permissions" },
    { id:"notifications", label:"Notification Settings" },
  ]},
];

// Map every data-bearing section's Firestore collection key back to its
// {mod, sec} config, so a live update from Firestore knows how to redraw it.
NAV.forEach(mod=>{
  if(!mod.sections) return;
  mod.sections.forEach(sec=>{
    if(sec.fields){
      keyMap[mod.id+"__"+sec.id] = { mod, sec };
    }
  });
});

/* ============================== STORAGE HELPERS =========================
   Every module's records now live in Cloud Firestore (collection name =
   the section "key", e.g. "leads__newlead"). A live onSnapshot listener
   keeps an in-memory cache in sync in real time, so getData(key) can stay
   synchronous everywhere in the rendering code below, while writes
   (add/update/delete) go straight to Firestore and sync back to everyone
   automatically — including other team members' screens.
   ========================================================================== */

const dataCache = {};      // key -> array of records (mirrors Firestore)
const activeListeners = new Set();

function ensureListener(key){
  if(activeListeners.has(key)) return;
  activeListeners.add(key);
  db.collection(key).onSnapshot(
    (snap)=>{
      dataCache[key] = snap.docs.map(d=>Object.assign({id:d.id}, d.data()));
      handleLiveUpdate(key);
    },
    (err)=>{ console.error("Firestore sync error on "+key, err); toast("Sync error: "+err.message, "error"); }
  );
}
function getData(key){
  ensureListener(key);
  return dataCache[key] || [];
}
async function addRecord(key, record){
  await db.collection(key).add(record);
}
async function updateRecordDoc(key, id, record){
  await db.collection(key).doc(id).set(record);
}
async function deleteRecordDoc(key, id){
  await db.collection(key).doc(id).delete();
}

function handleLiveUpdate(key){
  // If this key's table is currently on screen, refresh just the table
  // so nobody loses what they're typing in the form above it.
  const tbody = document.getElementById("tbody-"+key);
  if(tbody){
    const info = keyMap[key];
    if(info){
      const searchInput = document.getElementById(`search-${key}`);
      renderTable(info.mod, info.sec, key, searchInput ? searchInput.value : "");
    }
    return;
  }
  if(key === "team_members" && currentRoute.moduleId === "settings" && currentRoute.sectionId === "team" && typeof window.__teamMembersRedraw === "function"){
    window.__teamMembersRedraw();
    return;
  }
  if(key === "documents__upload" && currentRoute.moduleId === "documents"){
    renderRoute();
    return;
  }
  if(currentRoute.moduleId === "dashboard"){ renderDashboard(); return; }
  if(currentRoute.moduleId === "reports"){ renderRoute(); return; }
}

/* -------- generic app-settings document (roles / permissions / company / notifications) -------- */

let appSettings = { roles: DEFAULT_ROLES.slice(), permissions:{}, company:{}, notifications:{} };

async function loadAppSettings(){
  const ref = db.collection("settings").doc("app");
  const snap = await ref.get();
  if(snap.exists){
    const d = snap.data();
    appSettings = {
      roles: (d.roles && d.roles.length) ? d.roles : DEFAULT_ROLES.slice(),
      permissions: d.permissions || {},
      company: d.company || {},
      notifications: d.notifications || {email:true, sms:false, paymentReminders:true, leadAlerts:true},
    };
    if(!Object.keys(appSettings.permissions).length){
      appSettings.permissions = buildDefaultPermissions(appSettings.roles);
      await saveAppSettings();
    }
  } else {
    appSettings.permissions = buildDefaultPermissions(appSettings.roles);
    appSettings.notifications = {email:true, sms:false, paymentReminders:true, leadAlerts:true};
    await ref.set(appSettings);
  }
}
async function loadAppSettingsSafe(){
  // This runs only AFTER sign-in (Firestore rules require an authenticated
  // user to read anything). If it fails for any reason, fall back to
  // sensible defaults instead of blocking the whole app from opening.
  try{
    await loadAppSettings();
  } catch(err){
    console.error("Could not load shared settings, using defaults", err);
    appSettings.permissions = buildDefaultPermissions(appSettings.roles);
  }
}
async function saveAppSettings(){
  await db.collection("settings").doc("app").set(appSettings);
}
function buildDefaultPermissions(roles){
  const p = {};
  const allModuleIds = NAV.filter(n=>n.id!=="dashboard").map(n=>n.id);
  (roles||DEFAULT_ROLES).forEach(role=>{
    p[role] = (role === "Customer") ? ["customers","payments","documents","settings"] : allModuleIds.slice();
  });
  return p;
}
function isModuleAllowed(role, moduleId){
  if(moduleId === "dashboard" || moduleId === "settings") return true;
  const p = appSettings.permissions || {};
  if(!p[role]) return true;
  return p[role].includes(moduleId);
}

function esc(str){
  if(str === undefined || str === null) return "";
  return String(str).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}

function fmtDate(d){
  if(!d) return "—";
  try{
    const dt = new Date(d);
    if(isNaN(dt.getTime())) return d;
    return dt.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
  }catch(e){ return d; }
}
function fmtMoney(n){
  const num = Number(n);
  if(!n || isNaN(num)) return "₹0";
  return "₹" + num.toLocaleString("en-IN",{maximumFractionDigits:0});
}

function badgeClass(value){
  if(!value) return "badge-neutral";
  const v = String(value).toLowerCase();
  const good = ["paid","approved","completed","available","active","resolved","registered","verified","processed","sold","closed","signed","fulfilled"];
  const bad = ["rejected","cancelled","overdue","terminated","expired","absent","delayed","blocked"];
  const warn = ["pending","draft","applied","open","in progress","held","provisional","half day","on leave","sent","not booked","not filed"];
  if(good.some(g=>v.includes(g))) return "badge-success";
  if(bad.some(b=>v.includes(b))) return "badge-danger";
  if(warn.some(w=>v.includes(w))) return "badge-warning";
  return "badge-neutral";
}

/* ============================== TOASTS =================================== */

function toast(msg, type){
  const host = document.getElementById("toastHost");
  const el = document.createElement("div");
  el.className = "toast" + (type === "error" ? " error" : "");
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(()=>{ el.style.opacity="0"; el.style.transition="opacity .3s"; setTimeout(()=>el.remove(),300); }, 2600);
}

/* ============================== SESSION / AUTH ===========================
   Real sign-in now happens through Firebase Authentication (email + password),
   set up and managed from the Firebase console by the Admin. A lightweight
   profile (name + role) is kept in the "team_members" Firestore collection,
   keyed by each person's Firebase user ID, so the same name/role is
   remembered on every device they sign in from.
   ========================================================================== */

let currentUser = null;     // Firebase Auth user object
let currentProfile = null;  // { name, role, email }

function populateRoleSelect(){
  const sel = document.getElementById("loginRole");
  const roles = appSettings.roles && appSettings.roles.length ? appSettings.roles : DEFAULT_ROLES;
  sel.innerHTML = roles.map(r=>`<option value="${esc(r)}">${esc(r)}</option>`).join("");
}

function initials(name){
  if(!name) return "MR";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]||"")[0]||"").toUpperCase() + ((parts[1]||"")[0]||"").toUpperCase();
}

// Only the Chairman / Owner can view/edit these sensitive Settings sections
// (company details, roles, and the permissions matrix). Everyone else only
// sees Notification Settings under the Settings module.
const CHAIRMAN_ONLY_SETTINGS = ["company","team","roles","permissions"];
function isChairman(){
  return !!(currentProfile && currentProfile.role === "Chairman / Owner");
}

async function loadOrCreateProfile(user, typedName, typedRole){
  const ref = db.collection("team_members").doc(user.uid);
  const snap = await ref.get();
  if(snap.exists){
    return snap.data();
  }
  const profile = {
    name: typedName || user.email,
    role: typedRole || "Admin",
    email: user.email,
    createdAt: new Date().toISOString(),
  };
  await ref.set(profile);
  return profile;
}

/* ============================== ROUTING / STATE =========================== */

let currentRoute = { moduleId:"dashboard", sectionId:null };
let editState = {}; // key -> record id currently being edited

/* ============================== SIDEBAR ==================================== */

function buildSidebar(){
  const nav = document.getElementById("sidebarNav");
  const role = currentProfile ? currentProfile.role : null;
  let html = "";
  NAV.forEach(mod=>{
    const allowed = role ? isModuleAllowed(role, mod.id) : true;
    if(!allowed) return;
    if(mod.kind === "dashboard"){
      html += `<div class="nav-group single">
        <button class="nav-group-btn no-children" data-mod="${mod.id}" data-sec="">
          <span class="ic">${mod.icon}</span><span>${esc(mod.label)}</span>
        </button>
      </div>`;
    } else {
      let sections = mod.sections;
      if(mod.id === "settings" && !isChairman()){
        sections = mod.sections.filter(s=>!CHAIRMAN_ONLY_SETTINGS.includes(s.id));
      }
      const secs = sections.map(s=>
        `<a href="#" class="nav-link" data-mod="${mod.id}" data-sec="${s.id}">${esc(s.label)}</a>`
      ).join("");
      html += `<div class="nav-group" data-group="${mod.id}">
        <button class="nav-group-btn" data-toggle="${mod.id}">
          <span class="ic">${mod.icon}</span><span>${esc(mod.label)}</span><span class="chev">▶</span>
        </button>
        <div class="nav-children">${secs}</div>
      </div>`;
    }
  });
  nav.innerHTML = html;

  nav.querySelectorAll(".nav-group-btn[data-toggle]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const group = btn.closest(".nav-group");
      const wasOpen = group.classList.contains("open");
      nav.querySelectorAll(".nav-group").forEach(g=>g.classList.remove("open"));
      if(!wasOpen) group.classList.add("open");
    });
  });
  nav.querySelectorAll(".nav-group-btn.no-children").forEach(btn=>{
    btn.addEventListener("click", ()=> navigateTo("dashboard", null));
  });
  nav.querySelectorAll(".nav-link").forEach(a=>{
    a.addEventListener("click", (e)=>{
      e.preventDefault();
      navigateTo(a.dataset.mod, a.dataset.sec);
      closeMobileSidebar();
    });
  });

  highlightActiveNav();
}

function highlightActiveNav(){
  document.querySelectorAll(".nav-link").forEach(a=>{
    a.classList.toggle("active", a.dataset.mod === currentRoute.moduleId && a.dataset.sec === currentRoute.sectionId);
  });
  document.querySelectorAll(".nav-group").forEach(g=>{
    if(g.dataset.group === currentRoute.moduleId){
      g.classList.add("open");
    }
  });
  document.querySelectorAll(".nav-group-btn.no-children").forEach(b=>{
    b.classList.toggle("active", currentRoute.moduleId === "dashboard");
  });
}

function closeMobileSidebar(){
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").classList.remove("show");
}

/* ============================== NAVIGATION ================================= */

function navigateTo(moduleId, sectionId){
  const mod = NAV.find(m=>m.id === moduleId);
  if(!mod) return;
  if(!sectionId && mod.sections && mod.sections.length){
    sectionId = mod.sections[0].id;
  }
  if(moduleId === "settings" && !isChairman() && CHAIRMAN_ONLY_SETTINGS.includes(sectionId)){
    sectionId = "notifications";
  }
  currentRoute = { moduleId, sectionId };
  highlightActiveNav();
  renderRoute();
}

function renderRoute(){
  const mod = NAV.find(m=>m.id === currentRoute.moduleId);
  if(!mod) return;
  const titleEl = document.getElementById("pageTitle");
  const subEl = document.getElementById("pageSubtitle");

  if(mod.kind === "dashboard"){
    titleEl.textContent = "Dashboard";
    subEl.textContent = "Live overview of your business, generated from your workspace data";
    renderDashboard();
    return;
  }
  if(mod.kind === "reports"){
    const sec = mod.sections.find(s=>s.id === currentRoute.sectionId) || mod.sections[0];
    titleEl.textContent = "Reports & Analytics";
    subEl.textContent = sec.label;
    renderReports(mod, sec);
    return;
  }
  if(mod.kind === "settings"){
    const sec = mod.sections.find(s=>s.id === currentRoute.sectionId) || mod.sections[0];
    titleEl.textContent = "Settings";
    subEl.textContent = sec.label;
    renderSettings(mod, sec);
    return;
  }
  // generic group module
  const sec = mod.sections.find(s=>s.id === currentRoute.sectionId) || mod.sections[0];
  titleEl.textContent = mod.label;
  subEl.textContent = sec.label;
  if(sec.kind === "search"){
    renderDocView(mod, sec, "search");
  } else if(sec.kind === "download"){
    renderDocView(mod, sec, "download");
  } else {
    renderGenericSection(mod, sec);
  }
}

function renderSubtabs(mod, activeSecId){
  if(!mod.sections || mod.sections.length < 2) return "";
  const tabs = mod.sections.map(s=>
    `<button class="subtab ${s.id===activeSecId?'active':''}" data-mod="${mod.id}" data-sec="${s.id}">${esc(s.label)}</button>`
  ).join("");
  return `<div class="subtabs">${tabs}</div>`;
}
function bindSubtabs(container){
  container.querySelectorAll(".subtab").forEach(btn=>{
    btn.addEventListener("click", ()=> navigateTo(btn.dataset.mod, btn.dataset.sec));
  });
}

/* ============================== GENERIC CRUD RENDERER ====================== */

function refOptionsHtml(field, selectedId){
  const refData = getData(field.ref);
  if(!refData.length){
    return `<option value="">No records found — add under the related module first</option>`;
  }
  let html = `<option value="">— Select —</option>`;
  refData.forEach(rec=>{
    const label = (field.refLabel||[]).map(fn=>rec[fn]).filter(Boolean).join(" · ") || "(untitled)";
    html += `<option value="${esc(rec.id)}" ${rec.id===selectedId?"selected":""}>${esc(label)}</option>`;
  });
  return html;
}

function resolveRefLabel(field, id){
  if(!id) return "—";
  const refData = getData(field.ref);
  const rec = refData.find(r=>r.id === id);
  if(!rec) return "—";
  return (field.refLabel||[]).map(fn=>rec[fn]).filter(Boolean).join(" · ") || "(untitled)";
}

function fieldInputHtml(field, key, value){
  const id = `f-${key}-${field.name}`;
  const req = field.required ? "required" : "";
  const reqMark = field.required ? '<span class="req"> *</span>' : "";
  let inner = "";
  if(field.type === "select"){
    inner = `<select id="${id}" ${req}><option value="">— Select —</option>${
      field.options.map(o=>`<option value="${esc(o)}" ${o===value?"selected":""}>${esc(o)}</option>`).join("")
    }</select>`;
  } else if(field.type === "select-ref"){
    inner = `<select id="${id}" ${req}>${refOptionsHtml(field, value)}</select>`;
  } else if(field.type === "textarea"){
    inner = `<textarea id="${id}" ${req} placeholder="${esc(field.placeholder||"")}">${esc(value||"")}</textarea>`;
  } else if(field.type === "file"){
    inner = `<input type="file" id="${id}" data-field="${field.name}" />
      <div class="muted" style="font-size:11px;margin-top:4px;" id="${id}-existing">${value && value.name ? "Current file: "+esc(value.name) : ""}</div>`;
  } else {
    inner = `<input type="${field.type}" id="${id}" ${req} placeholder="${esc(field.placeholder||"")}" value="${esc(field.type==='number'? (value===0?0:(value||"")) : (value||""))}" ${field.type==='number'?'step="any"':""} />`;
  }
  return `<div class="field${field.type==='textarea'?' full':''}"><label>${esc(field.label)}${reqMark}</label>${inner}</div>`;
}

let fileBuffers = {}; // key -> {fieldName: {name,type,dataUrl}}

function bindFileInputs(mod, sec, key){
  sec.fields.filter(fl=>fl.type==="file").forEach(fl=>{
    const input = document.getElementById(`f-${key}-${fl.name}`);
    if(!input) return;
    input.addEventListener("change", (e)=>{
      const file = e.target.files[0];
      if(!file) return;
      if(file.size > 650*1024){
        toast("File too large for cloud storage here (max ~650KB). Filename will be saved without the attachment.","error");
        fileBuffers[key] = fileBuffers[key] || {};
        fileBuffers[key][fl.name] = { name:file.name, type:file.type, dataUrl:null };
        return;
      }
      const reader = new FileReader();
      reader.onload = ()=>{
        fileBuffers[key] = fileBuffers[key] || {};
        fileBuffers[key][fl.name] = { name:file.name, type:file.type, dataUrl:reader.result };
        toast("File attached: " + file.name);
      };
      reader.readAsDataURL(file);
    });
  });
}

function renderGenericSection(mod, sec){
  const key = mod.id + "__" + sec.id;
  const main = document.getElementById("mainContent");

  let html = renderSubtabs(mod, sec.id);
  html += `
    <div class="card">
      <div class="card-head">
        <div>
          <h3>${esc(sec.label)}</h3>
          <p class="hint">Add and manage ${esc(sec.label.toLowerCase())} records for Mundkar Realty</p>
        </div>
      </div>
      <form id="form-${key}" class="form-grid" novalidate>
        ${sec.fields.map(fl=>fieldInputHtml(fl, key, "")).join("")}
      </form>
      <div class="form-actions">
        <button class="btn btn-primary" id="save-${key}" type="button">Save Record</button>
        <button class="btn btn-ghost hidden" id="cancel-${key}" type="button">Cancel Edit</button>
      </div>
    </div>
    <div class="card">
      <div class="table-toolbar">
        <input type="text" id="search-${key}" placeholder="Search ${esc(sec.label.toLowerCase())}..." />
        <button class="btn btn-outline-gold btn-sm" id="export-${key}" type="button">Export CSV</button>
        <span class="table-count" id="count-${key}"></span>
      </div>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr>
            ${sec.fields.map(fl=>`<th>${esc(fl.label)}</th>`).join("")}
            <th>Added On</th><th>Actions</th>
          </tr></thead>
          <tbody id="tbody-${key}"></tbody>
        </table>
      </div>
    </div>
  `;
  main.innerHTML = html;
  bindSubtabs(main);
  bindFileInputs(mod, sec, key);

  document.getElementById(`save-${key}`).addEventListener("click", ()=> saveRecord(mod, sec, key));
  document.getElementById(`cancel-${key}`).addEventListener("click", ()=> cancelEdit(mod, sec, key));
  document.getElementById(`search-${key}`).addEventListener("input", (e)=> renderTable(mod, sec, key, e.target.value));
  document.getElementById(`export-${key}`).addEventListener("click", ()=> exportSectionCSV(mod, sec, key));

  editState[key] = null;
  renderTable(mod, sec, key, "");
}

async function saveRecord(mod, sec, key){
  const record = {};
  for(const fl of sec.fields){
    if(fl.type === "file"){
      const existing = editState[key] ? (getData(key).find(r=>r.id===editState[key])||{})[fl.name] : null;
      record[fl.name] = (fileBuffers[key] && fileBuffers[key][fl.name]) || existing || null;
      continue;
    }
    const input = document.getElementById(`f-${key}-${fl.name}`);
    let val = input.value;
    if(fl.type === "number"){ val = val === "" ? "" : Number(val); }
    if(fl.required && (val === "" || val === null || val === undefined)){
      toast(`"${fl.label}" is required`, "error");
      input.focus();
      return;
    }
    record[fl.name] = (val === undefined) ? "" : val;
  }

  const saveBtn = document.getElementById(`save-${key}`);
  const wasEditing = !!editState[key];
  if(saveBtn){ saveBtn.disabled = true; saveBtn.textContent = wasEditing ? "Updating..." : "Saving..."; }

  try{
    if(wasEditing){
      const existingRec = getData(key).find(r=>r.id === editState[key]) || {};
      record.createdAt = existingRec.createdAt || new Date().toISOString();
      await updateRecordDoc(key, editState[key], record);
      toast("Record updated");
    } else {
      record.createdAt = new Date().toISOString();
      await addRecord(key, record);
      toast("Record saved");
    }
    fileBuffers[key] = {};
    cancelEdit(mod, sec, key, true);
    renderTable(mod, sec, key, document.getElementById(`search-${key}`) ? document.getElementById(`search-${key}`).value : "");
  } catch(err){
    console.error(err);
    toast("Could not save: " + err.message, "error");
    if(saveBtn){ saveBtn.disabled = false; saveBtn.textContent = wasEditing ? "Update Record" : "Save Record"; }
  }
}

function cancelEdit(mod, sec, key, skipRerenderTable){
  editState[key] = null;
  const form = document.getElementById(`form-${key}`);
  sec.fields.forEach(fl=>{
    const input = document.getElementById(`f-${key}-${fl.name}`);
    if(!input) return;
    if(fl.type === "file"){
      const holder = document.getElementById(`f-${key}-${fl.name}-existing`);
      if(holder) holder.textContent = "";
      input.value = "";
    } else {
      input.value = "";
    }
  });
  document.getElementById(`cancel-${key}`).classList.add("hidden");
  document.getElementById(`save-${key}`).textContent = "Save Record";
  if(!skipRerenderTable) renderTable(mod, sec, key, "");
}

function editRecord(mod, sec, key, id){
  const data = getData(key);
  const rec = data.find(r=>r.id === id);
  if(!rec) return;
  editState[key] = id;
  sec.fields.forEach(fl=>{
    const input = document.getElementById(`f-${key}-${fl.name}`);
    if(!input) return;
    if(fl.type === "file"){
      const holder = document.getElementById(`f-${key}-${fl.name}-existing`);
      if(holder) holder.textContent = rec[fl.name] && rec[fl.name].name ? "Current file: " + rec[fl.name].name : "";
    } else if(fl.type === "select-ref"){
      input.innerHTML = refOptionsHtml(fl, rec[fl.name]);
    } else {
      input.value = rec[fl.name] !== undefined ? rec[fl.name] : "";
    }
  });
  document.getElementById(`cancel-${key}`).classList.remove("hidden");
  document.getElementById(`save-${key}`).textContent = "Update Record";
  document.getElementById(`form-${key}`).scrollIntoView({behavior:"smooth", block:"start"});
  toast("Editing record — update fields and click Update Record");
}

async function deleteRecord(mod, sec, key, id){
  if(!confirm("Delete this record permanently? This cannot be undone.")) return;
  try{
    await deleteRecordDoc(key, id);
    toast("Record deleted");
    renderTable(mod, sec, key, document.getElementById(`search-${key}`) ? document.getElementById(`search-${key}`).value : "");
  } catch(err){
    console.error(err);
    toast("Could not delete: " + err.message, "error");
  }
}

function matchesSearch(rec, sec, term){
  if(!term) return true;
  term = term.toLowerCase();
  return sec.fields.some(fl=>{
    let v = rec[fl.name];
    if(fl.type === "select-ref") v = resolveRefLabel(fl, v);
    if(fl.type === "file") v = v && v.name;
    return String(v||"").toLowerCase().includes(term);
  });
}

function renderTable(mod, sec, key, term){
  const tbody = document.getElementById(`tbody-${key}`);
  const countEl = document.getElementById(`count-${key}`);
  if(!tbody) return;
  const all = getData(key);
  const filtered = all.filter(r=>matchesSearch(r, sec, term));
  countEl.textContent = `${filtered.length} of ${all.length} record${all.length===1?"":"s"}`;

  if(!filtered.length){
    tbody.innerHTML = `<tr class="table-empty-row"><td colspan="${sec.fields.length+2}">
      ${all.length ? "No records match your search." : "No records yet. Use the form above to add the first entry."}
    </td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.slice().reverse().map(rec=>{
    const cells = sec.fields.map(fl=>{
      let v = rec[fl.name];
      if(fl.type === "select-ref"){
        return `<td>${esc(resolveRefLabel(fl, v))}</td>`;
      }
      if(fl.type === "file"){
        if(v && v.dataUrl){
          return `<td><a href="${v.dataUrl}" download="${esc(v.name)}" class="badge badge-info">⬇ ${esc(v.name)}</a></td>`;
        } else if(v && v.name){
          return `<td><span class="badge badge-neutral">${esc(v.name)}</span></td>`;
        }
        return `<td>—</td>`;
      }
      if(fl.type === "textarea"){
        const t = v ? String(v) : "";
        return `<td title="${esc(t)}">${esc(t.length>44 ? t.slice(0,44)+"…" : (t||"—"))}</td>`;
      }
      if(fl.type === "date"){
        return `<td>${v ? fmtDate(v) : "—"}</td>`;
      }
      if(fl.type === "number"){
        return `<td>${v!==undefined && v!=="" ? Number(v).toLocaleString("en-IN") : "—"}</td>`;
      }
      if(fl.type === "select" && fl.label.toLowerCase().includes("status")){
        return `<td>${v ? `<span class="badge ${badgeClass(v)}">${esc(v)}</span>` : "—"}</td>`;
      }
      return `<td>${v ? esc(v) : "—"}</td>`;
    }).join("");
    return `<tr>
      ${cells}
      <td>${fmtDate(rec.createdAt)}</td>
      <td class="row-actions">
        <button class="edit-btn" data-act="edit" data-id="${rec.id}">Edit</button>
        <button class="del-btn" data-act="del" data-id="${rec.id}">Delete</button>
      </td>
    </tr>`;
  }).join("");

  tbody.querySelectorAll("[data-act='edit']").forEach(b=> b.addEventListener("click", ()=> editRecord(mod, sec, key, b.dataset.id)));
  tbody.querySelectorAll("[data-act='del']").forEach(b=> b.addEventListener("click", ()=> deleteRecord(mod, sec, key, b.dataset.id)));
}

function exportSectionCSV(mod, sec, key){
  const data = getData(key);
  if(!data.length){ toast("No data to export yet", "error"); return; }
  const cols = sec.fields.map(fl=>fl.label);
  const rows = data.map(rec=> sec.fields.map(fl=>{
    let v = rec[fl.name];
    if(fl.type === "select-ref") v = resolveRefLabel(fl, v);
    if(fl.type === "file") v = v && v.name ? v.name : "";
    return v;
  }));
  downloadCSV(`${mod.id}_${sec.id}.csv`, cols, rows);
}

function downloadCSV(filename, columns, rows){
  let csv = columns.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(",") + "\n";
  rows.forEach(r=>{ csv += r.map(v=>'"'+String(v===undefined||v===null?"":v).replace(/"/g,'""')+'"').join(",") + "\n"; });
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

/* ============================== DOCUMENT SEARCH / DOWNLOAD VIEWS =========== */

function renderDocView(mod, sec, mode){
  const key = "documents__upload";
  const uploadSec = mod.sections.find(s=>s.id==="upload");
  const main = document.getElementById("mainContent");
  let html = renderSubtabs(mod, sec.id);
  html += `
    <div class="card">
      <div class="card-head"><div>
        <h3>${esc(sec.label)}</h3>
        <p class="hint">${mode==="search" ? "Search across all uploaded documents by name, category or related record." : "Download files that were attached under Upload Documents."}</p>
      </div></div>
      <div class="table-toolbar">
        <input type="text" id="docview-search" placeholder="Search documents..." />
        <span class="table-count" id="docview-count"></span>
      </div>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr>
            ${uploadSec.fields.map(fl=>`<th>${esc(fl.label)}</th>`).join("")}
            <th>Added On</th><th>Actions</th>
          </tr></thead>
          <tbody id="docview-tbody"></tbody>
        </table>
      </div>
    </div>
  `;
  main.innerHTML = html;
  bindSubtabs(main);

  function draw(term){
    const all = getData(key);
    const filtered = all.filter(r=>matchesSearch(r, uploadSec, term));
    document.getElementById("docview-count").textContent = `${filtered.length} of ${all.length} document${all.length===1?"":"s"}`;
    const tbody = document.getElementById("docview-tbody");
    if(!filtered.length){
      tbody.innerHTML = `<tr class="table-empty-row"><td colspan="${uploadSec.fields.length+2}">
        ${all.length ? "No documents match your search." : "No documents uploaded yet. Go to Upload Documents to add the first file."}
      </td></tr>`;
      return;
    }
    tbody.innerHTML = filtered.slice().reverse().map(rec=>{
      const cells = uploadSec.fields.map(fl=>{
        let v = rec[fl.name];
        if(fl.type === "file"){
          if(v && v.dataUrl) return `<td><span class="badge badge-info">${esc(v.name)}</span></td>`;
          if(v && v.name) return `<td><span class="badge badge-neutral">${esc(v.name)}</span></td>`;
          return `<td>—</td>`;
        }
        if(fl.type === "date") return `<td>${v?fmtDate(v):"—"}</td>`;
        if(fl.type === "textarea"){
          const t = v?String(v):"";
          return `<td>${esc(t.length>44?t.slice(0,44)+"…":(t||"—"))}</td>`;
        }
        return `<td>${v?esc(v):"—"}</td>`;
      }).join("");
      const file = rec.file;
      const dlBtn = mode === "download"
        ? (file && file.dataUrl
            ? `<a class="btn btn-sm btn-outline-gold" href="${file.dataUrl}" download="${esc(file.name)}">Download</a>`
            : `<button class="btn btn-sm btn-ghost" disabled>No File</button>`)
        : "";
      return `<tr>${cells}<td>${fmtDate(rec.createdAt)}</td><td class="row-actions">${dlBtn}</td></tr>`;
    }).join("");
  }
  document.getElementById("docview-search").addEventListener("input", (e)=>draw(e.target.value));
  draw("");
}

/* ============================== DASHBOARD =================================== */

function renderDashboard(){
  const main = document.getElementById("mainContent");

  const leads = getData("leads__newlead");
  const conversions = getData("leads__conversion");
  const bookings = getData("booking__form");
  const receipts = getData("payments__receipts");
  const outstanding = getData("payments__outstanding");
  const units = getData("projects__unit");
  const progress = getData("construction__progress");

  const totalBookingValue = bookings.reduce((s,b)=>s+(Number(b.bookingAmount)||0),0);
  const totalCollections = receipts.reduce((s,r)=>s+(Number(r.amount)||0),0);
  const totalOutstanding = outstanding.reduce((s,o)=>s+(Number(o.outstandingAmount)||0),0);

  const unitStatusCounts = {Available:0, Booked:0, Sold:0, Blocked:0};
  units.forEach(u=>{ if(unitStatusCounts[u.status] !== undefined) unitStatusCounts[u.status]++; });
  const totalUnits = units.length;

  const avgProgress = progress.length
    ? Math.round(progress.reduce((s,p)=>s+(Number(p.percentComplete)||0),0)/progress.length)
    : 0;

  const leadStatusCounts = {};
  STATUS_LEAD.forEach(s=>leadStatusCounts[s]=0);
  leads.forEach(l=>{ if(leadStatusCounts[l.status]!==undefined) leadStatusCounts[l.status]++; });

  const html = `
    <div class="kpi-grid">
      ${kpiCard("💰","Total Revenue (Booked)", fmtMoney(totalBookingValue), bookings.length + " booking" + (bookings.length===1?"":"s") + " recorded", "var(--success-bg)","var(--success)")}
      ${kpiCard("🧾","Total Collections", fmtMoney(totalCollections), receipts.length + " receipt" + (receipts.length===1?"":"s") + " recorded", "var(--info-bg)","var(--info)")}
      ${kpiCard("⏳","Pending Payments", fmtMoney(totalOutstanding), outstanding.length + " outstanding entr" + (outstanding.length===1?"y":"ies"), "var(--warning-bg)","var(--warning)")}
      ${kpiCard("🏢","Inventory Status", totalUnits ? (unitStatusCounts.Available + " Available / " + totalUnits + " Total") : "0 Units", totalUnits ? unitStatusCounts.Sold + " sold · " + unitStatusCounts.Booked + " booked" : "Add units under Projects Management", "var(--gold-100)","var(--gold-500)")}
      ${kpiCard("🏗️","Construction Progress", progress.length ? avgProgress+"% Avg" : "No Data", progress.length ? progress.length + " milestone" + (progress.length===1?"":"s") + " tracked" : "Add entries under Construction Management", "var(--info-bg)","var(--info)")}
      ${kpiCard("🎯","Lead Summary", leads.length + " Total Leads", conversions.length + " converted so far", "var(--success-bg)","var(--success)")}
    </div>

    <div class="dash-grid">
      <div class="card">
        <div class="card-head"><div><h3>Leads by Status</h3><p class="hint">Distribution of all leads currently in your pipeline</p></div></div>
        ${leads.length ? renderBarChart(leadStatusCounts) : emptyState("🎯","No leads yet","Add your first lead under Lead Management → New Lead")}
      </div>
      <div class="card">
        <div class="card-head"><div><h3>Inventory Breakdown</h3><p class="hint">Unit status across all projects</p></div></div>
        ${totalUnits ? renderDonutLegend(unitStatusCounts) : emptyState("🏢","No units yet","Add units under Projects Management → Unit Master")}
      </div>
    </div>

    <div class="dash-grid mt-20">
      <div class="card">
        <div class="card-head"><div><h3>Recent Bookings</h3><p class="hint">Latest entries from Booking Management</p></div></div>
        ${renderMiniTable(bookings, [
            {h:"Booking Date", get:r=>fmtDate(r.bookingDate)},
            {h:"Amount", get:r=>fmtMoney(r.bookingAmount)},
            {h:"Payment Plan", get:r=>r.paymentPlan||"—"},
          ], "No bookings recorded yet.")}
      </div>
      <div class="card">
        <div class="card-head"><div><h3>Recent Receipts</h3><p class="hint">Latest entries from Payment Management → Receipts</p></div></div>
        ${renderMiniTable(receipts, [
            {h:"Date", get:r=>fmtDate(r.date)},
            {h:"Receipt No.", get:r=>r.receiptNo||"—"},
            {h:"Amount", get:r=>fmtMoney(r.amount)},
          ], "No receipts recorded yet.")}
      </div>
    </div>
  `;
  main.innerHTML = html;
}

function kpiCard(icon,label,value,foot,bg,fg){
  return `<div class="kpi-card">
    <div class="kpi-top"><span class="kpi-label">${esc(label)}</span>
      <span class="kpi-icon" style="background:${bg};color:${fg}">${icon}</span>
    </div>
    <div class="kpi-value">${value}</div>
    <div class="kpi-foot">${esc(foot)}</div>
  </div>`;
}

function emptyState(icon,title,sub){
  return `<div class="empty-state"><div class="es-icon">${icon}</div><div class="es-title">${esc(title)}</div><div class="es-sub">${esc(sub)}</div></div>`;
}

function renderBarChart(counts){
  const max = Math.max(1, ...Object.values(counts));
  const cols = Object.entries(counts).map(([label,val])=>{
    const h = Math.round((val/max)*160);
    return `<div class="bar-col">
      <div style="font-size:11px;font-weight:700;color:var(--text)">${val}</div>
      <div class="bar" style="height:${h}px"></div>
      <div class="bar-lbl">${esc(label)}</div>
    </div>`;
  }).join("");
  return `<div class="bars-chart">${cols}</div>`;
}

function renderDonutLegend(counts){
  const colors = {Available:"var(--success)", Booked:"var(--warning)", Sold:"var(--info)", Blocked:"var(--danger)"};
  const total = Object.values(counts).reduce((a,b)=>a+b,0) || 1;
  let cumPct = 0;
  const stops = Object.entries(counts).map(([k,v])=>{
    const pct = (v/total)*100;
    const s = `${colors[k]||'var(--text-faint)'} ${cumPct}% ${cumPct+pct}%`;
    cumPct += pct;
    return s;
  }).join(", ");
  const legend = Object.entries(counts).map(([k,v])=>
    `<div class="legend-item"><span class="legend-dot" style="background:${colors[k]||'var(--text-faint)'}"></span>${esc(k)}: <strong>${v}</strong></div>`
  ).join("");
  return `<div class="donut-wrap">
    <div style="width:150px;height:150px;border-radius:50%;background:conic-gradient(${stops});"></div>
    <div class="legend">${legend}</div>
  </div>`;
}

function renderMiniTable(records, cols, emptyMsg){
  if(!records.length){
    return emptyState("📋","Nothing here yet",emptyMsg);
  }
  const rows = records.slice().reverse().slice(0,5);
  return `<div class="table-scroll"><table class="data-table">
    <thead><tr>${cols.map(c=>`<th>${esc(c.h)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(r=>`<tr>${cols.map(c=>`<td>${esc(c.get(r))}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}

/* ============================== REPORTS ===================================== */

function renderReports(mod, sec){
  const main = document.getElementById("mainContent");
  let html = renderSubtabs(mod, sec.id);
  let body = "";

  if(sec.id === "sales"){
    const bookings = getData("booking__form");
    const bookingSec = NAV.find(m=>m.id==="booking").sections.find(s=>s.id==="form");
    body = reportCard("Sales Report — All Bookings",
      "Read-only view aggregated from Booking Management. Use Booking Management to add or edit records.",
      bookingSec.fields, bookings, () => exportSectionCSV({id:"reports"}, bookingSec, "booking__form"));
  } else if(sec.id === "collection"){
    const receipts = getData("payments__receipts");
    const receiptSec = NAV.find(m=>m.id==="payments").sections.find(s=>s.id==="receipts");
    body = reportCard("Collection Report — All Receipts",
      "Read-only view aggregated from Payment Management → Receipts.",
      receiptSec.fields, receipts, () => exportSectionCSV({id:"reports"}, receiptSec, "payments__receipts"));
  } else if(sec.id === "inventory"){
    const units = getData("projects__unit");
    const unitSec = NAV.find(m=>m.id==="projects").sections.find(s=>s.id==="unit");
    const counts = {Available:0,Booked:0,Sold:0,Blocked:0};
    units.forEach(u=>{ if(counts[u.status]!==undefined) counts[u.status]++; });
    body = `<div class="card"><div class="card-head"><div><h3>Inventory Summary</h3><p class="hint">Unit status across all projects</p></div></div>
      ${units.length ? renderDonutLegend(counts) : emptyState("🏢","No units yet","Add units under Projects Management → Unit Master")}
    </div>` + reportCard("Inventory Report — All Units", "Read-only view aggregated from Projects Management → Unit Master.",
      unitSec.fields, units, () => exportSectionCSV({id:"reports"}, unitSec, "projects__unit"));
  } else if(sec.id === "construction"){
    const prog = getData("construction__progress");
    const progSec = NAV.find(m=>m.id==="construction").sections.find(s=>s.id==="progress");
    body = reportCard("Construction Report — Progress Tracking",
      "Read-only view aggregated from Construction Management → Progress Tracking.",
      progSec.fields, prog, () => exportSectionCSV({id:"reports"}, progSec, "construction__progress"));
  } else if(sec.id === "financial"){
    const ledger = getData("accounting__ledger");
    const ledgerSec = NAV.find(m=>m.id==="accounting").sections.find(s=>s.id==="ledger");
    body = reportCard("Financial Report — Ledger Summary",
      "Read-only view aggregated from Accounting & Finance → Ledger.",
      ledgerSec.fields, ledger, () => exportSectionCSV({id:"reports"}, ledgerSec, "accounting__ledger"));
  }

  main.innerHTML = html + body;
  bindSubtabs(main);
  const expBtn = main.querySelector("[data-export-report]");
  if(expBtn){ expBtn.addEventListener("click", window.__reportExportHandler); }
}

function reportCard(title, hint, fields, data, exportFn){
  window.__reportExportHandler = exportFn;
  const rows = data.slice().reverse();
  return `<div class="card">
    <div class="card-head">
      <div><h3>${esc(title)}</h3><p class="hint">${esc(hint)}</p></div>
      <button class="btn btn-outline-gold btn-sm" data-export-report="1">Export CSV</button>
    </div>
    <div class="table-scroll"><table class="data-table">
      <thead><tr>${fields.map(fl=>`<th>${esc(fl.label)}</th>`).join("")}</tr></thead>
      <tbody>
        ${rows.length ? rows.map(rec=>`<tr>${fields.map(fl=>{
          let v = rec[fl.name];
          if(fl.type==="select-ref") v = resolveRefLabel(fl, v);
          if(fl.type==="file") v = v && v.name;
          if(fl.type==="date") v = v ? fmtDate(v) : "";
          return `<td>${v?esc(v):"—"}</td>`;
        }).join("")}</tr>`).join("") : `<tr class="table-empty-row"><td colspan="${fields.length}">No data available yet. Records will appear here once entered in the source module.</td></tr>`}
      </tbody>
    </table></div>
  </div>`;
}

/* ============================== SETTINGS ===================================== */

function renderSettings(mod, sec){
  const main = document.getElementById("mainContent");

  if(CHAIRMAN_ONLY_SETTINGS.includes(sec.id) && !isChairman()){
    const visibleMod = Object.assign({}, mod, {sections: mod.sections.filter(s=>!CHAIRMAN_ONLY_SETTINGS.includes(s.id))});
    main.innerHTML = renderSubtabs(visibleMod, "notifications") + `
      <div class="card">
        <div class="empty-state" style="padding:50px 16px;">
          <div class="es-icon">🔒</div>
          <div class="es-title">Restricted to Chairman / Owner</div>
          <div class="es-sub">This section (Company Settings, User Roles, and Permissions) can only be viewed and edited by the Chairman / Owner. If you need a change made here, please ask them directly.</div>
        </div>
      </div>`;
    bindSubtabs(main);
    return;
  }

  let html = renderSubtabs(mod, sec.id);

  if(sec.id === "company"){
    const c = appSettings.company || {};
    html += `<div class="card">
      <div class="card-head"><div><h3>Company Settings</h3><p class="hint">These details appear across generated reports and demand letters — shared with your whole team</p></div></div>
      <div class="form-grid">
        <div class="field"><label>Company Name</label><input id="cs-name" value="${esc(c.name||"Mundkar Realty")}" /></div>
        <div class="field"><label>Registered Address</label><input id="cs-address" value="${esc(c.address||"")}" /></div>
        <div class="field"><label>Phone</label><input id="cs-phone" value="${esc(c.phone||"")}" /></div>
        <div class="field"><label>Email</label><input id="cs-email" value="${esc(c.email||"")}" /></div>
        <div class="field"><label>GSTIN</label><input id="cs-gstin" value="${esc(c.gstin||"")}" /></div>
        <div class="field"><label>Default RERA No.</label><input id="cs-rera" value="${esc(c.rera||"")}" /></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" id="cs-save">Save Company Settings</button></div>
    </div>`;
    main.innerHTML = html;
    bindSubtabs(main);
    document.getElementById("cs-save").addEventListener("click", async ()=>{
      appSettings.company = {
        name: document.getElementById("cs-name").value,
        address: document.getElementById("cs-address").value,
        phone: document.getElementById("cs-phone").value,
        email: document.getElementById("cs-email").value,
        gstin: document.getElementById("cs-gstin").value,
        rera: document.getElementById("cs-rera").value,
      };
      await saveAppSettings();
      toast("Company settings saved");
    });
    return;
  }

  if(sec.id === "team"){
    const roles = appSettings.roles && appSettings.roles.length ? appSettings.roles : DEFAULT_ROLES;
    const members = getData("team_members"); // live collection of everyone who has ever logged in
    html += `<div class="card">
      <div class="card-head"><div>
        <h3>Team Members</h3>
        <p class="hint">Everyone who has signed in at least once appears here. Fix a name or role if someone picked the wrong one on their first login — Firebase only manages the email/password, so the Role always lives here.</p>
      </div></div>
      <div class="table-scroll"><table class="data-table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>First Signed In</th><th>Actions</th></tr></thead>
        <tbody id="team-tbody"></tbody>
      </table></div>
    </div>`;
    main.innerHTML = html;
    bindSubtabs(main);

    function drawTeam(){
      const list = getData("team_members");
      const tbody = document.getElementById("team-tbody");
      if(!tbody) return;
      if(!list.length){
        tbody.innerHTML = `<tr class="table-empty-row"><td colspan="5">Nobody has signed in yet. Once your staff log in for the first time, they'll appear here.</td></tr>`;
        return;
      }
      tbody.innerHTML = list.slice().sort((a,b)=>(a.name||"").localeCompare(b.name||"")).map(m=>`
        <tr>
          <td><input type="text" id="team-name-${m.id}" value="${esc(m.name||"")}" style="border:1px solid var(--border);border-radius:6px;padding:6px 8px;background:var(--surface-2);color:var(--text);width:100%;min-width:130px;" /></td>
          <td>${esc(m.email||"—")}</td>
          <td>
            <select id="team-role-${m.id}" style="border:1px solid var(--border);border-radius:6px;padding:6px 8px;background:var(--surface-2);color:var(--text);">
              ${roles.map(r=>`<option value="${esc(r)}" ${r===m.role?"selected":""}>${esc(r)}</option>`).join("")}
            </select>
          </td>
          <td>${fmtDate(m.createdAt)}</td>
          <td class="row-actions"><button class="edit-btn" data-save-member="${m.id}">Save</button></td>
        </tr>
      `).join("");
      tbody.querySelectorAll("[data-save-member]").forEach(btn=>{
        btn.addEventListener("click", async ()=>{
          const id = btn.dataset.saveMember;
          const name = document.getElementById(`team-name-${id}`).value.trim();
          const role = document.getElementById(`team-role-${id}`).value;
          if(!name){ toast("Name can't be empty","error"); return; }
          try{
            const existing = getData("team_members").find(m=>m.id===id) || {};
            const record = Object.assign({}, existing, {name, role});
            delete record.id;
            await updateRecordDoc("team_members", id, record);
            toast("Team member updated");
          } catch(err){
            console.error(err);
            toast("Could not update: " + err.message, "error");
          }
        });
      });
    }
    drawTeam();
    // keep this table live if Firestore data changes while it's open
    window.__teamMembersRedraw = drawTeam;
    return;
  }

  if(sec.id === "roles"){
    html += `<div class="card">
      <div class="card-head"><div><h3>User Roles</h3><p class="hint">Manage the roles available for login and permission assignment</p></div></div>
      <div class="form-grid">
        <div class="field"><label>New Role Name</label><input id="role-new" placeholder="e.g. Legal Advisor" /></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" id="role-add">Add Role</button></div>
    </div>
    <div class="card">
      <div class="card-head"><div>
        <h3>Adding Team Members</h3>
        <p class="hint">Roles here only control what a person sees inside the ERP. To actually let someone sign in, go to your
        <strong>Firebase console → Authentication → Users → Add user</strong> and create their email + password there first.</p>
      </div></div>
    </div>
    <div class="card">
      <div class="table-scroll"><table class="data-table">
        <thead><tr><th>Role Name</th><th>Type</th><th>Actions</th></tr></thead>
        <tbody id="roles-tbody"></tbody>
      </table></div>
    </div>`;
    main.innerHTML = html;
    bindSubtabs(main);

    function drawRoles(){
      const rs = appSettings.roles || DEFAULT_ROLES;
      document.getElementById("roles-tbody").innerHTML = rs.map(r=>{
        const isDefault = DEFAULT_ROLES.includes(r);
        return `<tr><td>${esc(r)}</td><td><span class="badge ${isDefault?'badge-info':'badge-neutral'}">${isDefault?"Default":"Custom"}</span></td>
          <td class="row-actions">${isDefault? "" : `<button class="del-btn" data-role="${esc(r)}">Delete</button>`}</td></tr>`;
      }).join("");
      document.querySelectorAll("#roles-tbody [data-role]").forEach(b=>{
        b.addEventListener("click", async ()=>{
          appSettings.roles = (appSettings.roles||[]).filter(x=>x!==b.dataset.role);
          delete appSettings.permissions[b.dataset.role];
          await saveAppSettings();
          toast("Role removed");
          drawRoles();
        });
      });
    }
    drawRoles();
    document.getElementById("role-add").addEventListener("click", async ()=>{
      const val = document.getElementById("role-new").value.trim();
      if(!val){ toast("Enter a role name","error"); return; }
      const rs = appSettings.roles || DEFAULT_ROLES.slice();
      if(rs.includes(val)){ toast("Role already exists","error"); return; }
      rs.push(val);
      appSettings.roles = rs;
      if(!appSettings.permissions[val]){
        appSettings.permissions[val] = NAV.filter(n=>n.id!=="dashboard").map(n=>n.id);
      }
      await saveAppSettings();
      document.getElementById("role-new").value = "";
      toast("Role added");
      drawRoles();
    });
    return;
  }

  if(sec.id === "permissions"){
    const roles = appSettings.roles || DEFAULT_ROLES;
    const perms = appSettings.permissions || {};
    const modules = NAV.filter(n=>n.id!=="dashboard" && n.id!=="settings");
    html += `<div class="card">
      <div class="card-head"><div><h3>Module Permissions</h3><p class="hint">Choose which modules each role can see in the sidebar. Dashboard and Settings are always visible. This applies to everyone using this shared workspace.</p></div></div>
      <div class="perm-table-wrap"><table class="perm-table">
        <thead><tr><th>Role</th>${modules.map(m=>`<th>${esc(m.label)}</th>`).join("")}</tr></thead>
        <tbody>
          ${roles.map(role=>{
            const allowed = perms[role] || [];
            return `<tr><td>${esc(role)}</td>${modules.map(m=>
              `<td><input type="checkbox" data-role="${esc(role)}" data-mod="${m.id}" ${allowed.includes(m.id)?"checked":""}/></td>`
            ).join("")}</tr>`;
          }).join("")}
        </tbody>
      </table></div>
      <div class="form-actions"><button class="btn btn-primary" id="perm-save">Save Permissions</button></div>
    </div>`;
    main.innerHTML = html;
    bindSubtabs(main);
    document.getElementById("perm-save").addEventListener("click", async ()=>{
      const newPerms = {};
      roles.forEach(role=>{ newPerms[role] = []; });
      document.querySelectorAll(".perm-table input[type=checkbox]").forEach(cb=>{
        if(cb.checked) newPerms[cb.dataset.role].push(cb.dataset.mod);
      });
      appSettings.permissions = newPerms;
      await saveAppSettings();
      toast("Permissions saved");
      buildSidebar();
    });
    return;
  }

  if(sec.id === "notifications"){
    const n = appSettings.notifications || {email:true, sms:false, paymentReminders:true, leadAlerts:true};
    html += `<div class="card">
      <div class="card-head"><div><h3>Notification Settings</h3><p class="hint">Preferences for how this workspace surfaces alerts (informational — this build does not send external emails/SMS on its own)</p></div></div>
      <div class="toggle-row">
        <div><div class="tr-title">Email Notifications</div><div class="tr-sub">Summaries of key updates via email</div></div>
        <label class="switch"><input type="checkbox" id="nt-email" ${n.email?"checked":""}/><span class="slider"></span></label>
      </div>
      <div class="toggle-row">
        <div><div class="tr-title">SMS Notifications</div><div class="tr-sub">Critical alerts via SMS</div></div>
        <label class="switch"><input type="checkbox" id="nt-sms" ${n.sms?"checked":""}/><span class="slider"></span></label>
      </div>
      <div class="toggle-row">
        <div><div class="tr-title">Payment Reminders</div><div class="tr-sub">Notify before installment due dates</div></div>
        <label class="switch"><input type="checkbox" id="nt-pay" ${n.paymentReminders?"checked":""}/><span class="slider"></span></label>
      </div>
      <div class="toggle-row">
        <div><div class="tr-title">Lead Alerts</div><div class="tr-sub">Notify sales team of new leads and follow-ups</div></div>
        <label class="switch"><input type="checkbox" id="nt-lead" ${n.leadAlerts?"checked":""}/><span class="slider"></span></label>
      </div>
      <div class="form-actions"><button class="btn btn-primary" id="nt-save">Save Notification Settings</button></div>
    </div>`;
    main.innerHTML = html;
    bindSubtabs(main);
    document.getElementById("nt-save").addEventListener("click", async ()=>{
      appSettings.notifications = {
        email: document.getElementById("nt-email").checked,
        sms: document.getElementById("nt-sms").checked,
        paymentReminders: document.getElementById("nt-pay").checked,
        leadAlerts: document.getElementById("nt-lead").checked,
      };
      await saveAppSettings();
      toast("Notification settings saved");
    });
    return;
  }
}

/* ============================== THEME ======================================== */

function applyTheme(mode){
  document.documentElement.setAttribute("data-theme", mode);
  document.getElementById("themeToggle").textContent = mode === "dark" ? "☀️" : "🌙";
  localStorage.setItem("erp_theme", mode);
}
function toggleTheme(){
  const cur = document.documentElement.getAttribute("data-theme");
  applyTheme(cur === "dark" ? "light" : "dark");
}

/* ============================== CONNECTIVITY / OFFLINE SUPPORT ===========
   Firestore's offline persistence (enabled above) means data already seen
   stays visible, and anything saved offline queues up locally and syncs the
   moment the connection returns. This just keeps the person informed of
   which mode they're currently in via the topbar badge.
   ========================================================================== */

function updateSyncBadge(){
  const badge = document.getElementById("syncBadge");
  if(!badge) return;
  if(navigator.onLine){
    badge.innerHTML = '<span class="sync-dot"></span>Live &amp; Shared';
    badge.classList.remove("sync-badge-offline");
  } else {
    badge.innerHTML = '<span class="sync-dot sync-dot-offline"></span>Offline — will sync later';
    badge.classList.add("sync-badge-offline");
    toast("You're offline. New entries will save locally and sync once you're back online.");
  }
}

function registerServiceWorker(){
  if("serviceWorker" in navigator){
    navigator.serviceWorker.register("sw.js").catch((err)=>{
      console.warn("Service worker registration failed", err);
    });
  }
}

/* ============================== INIT ========================================= */

async function showApp(){
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  document.getElementById("userNameDisplay").textContent = currentProfile.name;
  document.getElementById("userRoleDisplay").textContent = currentProfile.role;
  document.getElementById("userAvatar").textContent = initials(currentProfile.name);
  buildSidebar();
  navigateTo("dashboard", null);
}

function showLogin(){
  document.getElementById("appShell").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  populateRoleSelect();
  const submitBtn = document.getElementById("loginSubmitBtn");
  if(submitBtn){ submitBtn.disabled = false; submitBtn.textContent = "Sign In"; }
}

function showLoginError(msg){
  const el = document.getElementById("loginError");
  el.textContent = msg;
  el.classList.remove("hidden");
}
function hideLoginError(){
  document.getElementById("loginError").classList.add("hidden");
}

function friendlyAuthError(err){
  const code = err && err.code ? err.code : "";
  const map = {
    "auth/invalid-email": "That email address doesn't look valid.",
    "auth/user-not-found": "No account found with this email. Ask your Admin to add you under Firebase Authentication.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/invalid-credential": "Incorrect email or password. Please try again.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/network-request-failed": "Network error — please check your internet connection.",
    "auth/user-disabled": "This account has been disabled. Contact your Admin.",
  };
  return map[code] || (err && err.message) || "Could not sign in. Please try again.";
}

async function init(){
  const savedTheme = localStorage.getItem("erp_theme") || "light";
  applyTheme(savedTheme);

  registerServiceWorker();
  updateSyncBadge();
  window.addEventListener("online", updateSyncBadge);
  window.addEventListener("offline", updateSyncBadge);

  // Show the default role list immediately — this needs no login and no
  // network call, so the dropdown always works even before Firebase responds.
  populateRoleSelect();

  document.getElementById("loginForm").addEventListener("submit", async (e)=>{
    e.preventDefault();
    hideLoginError();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPass").value;
    const typedName = document.getElementById("loginName").value.trim();
    const typedRole = document.getElementById("loginRole").value;
    const submitBtn = document.getElementById("loginSubmitBtn");
    submitBtn.disabled = true; submitBtn.textContent = "Signing in...";
    try{
      const cred = await auth.signInWithEmailAndPassword(email, password);
      currentProfile = await loadOrCreateProfile(cred.user, typedName, typedRole);
      currentUser = cred.user;
      await loadAppSettingsSafe();
      toast("Welcome, " + currentProfile.name);
      await showApp();
    } catch(err){
      console.error(err);
      showLoginError(friendlyAuthError(err));
      submitBtn.disabled = false; submitBtn.textContent = "Sign In";
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", async ()=>{
    if(!confirm("Sign out of the ERP workspace?")) return;
    await auth.signOut();
  });

  document.getElementById("themeToggle").addEventListener("click", toggleTheme);

  document.getElementById("menuToggle").addEventListener("click", ()=>{
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarOverlay").classList.add("show");
  });
  document.getElementById("sidebarClose").addEventListener("click", closeMobileSidebar);
  document.getElementById("sidebarOverlay").addEventListener("click", closeMobileSidebar);

  document.getElementById("navSearch").addEventListener("input", (e)=>{
    const term = e.target.value.toLowerCase();
    document.querySelectorAll(".nav-group").forEach(group=>{
      const labelEl = group.querySelector(".nav-group-btn span:nth-child(2)");
      const groupLabel = labelEl ? labelEl.textContent.toLowerCase() : "";
      const links = group.querySelectorAll(".nav-link");
      let anyMatch = groupLabel.includes(term);
      links.forEach(a=>{
        const match = a.textContent.toLowerCase().includes(term) || groupLabel.includes(term);
        a.style.display = term && !match ? "none" : "";
        if(match) anyMatch = true;
      });
      group.style.display = term && !anyMatch ? "none" : "";
      if(term && anyMatch && links.length) group.classList.add("open");
    });
  });

  // Firebase Auth drives the actual session. This fires immediately on load
  // if the person is already signed in on this device/browser.
  auth.onAuthStateChanged(async (user)=>{
    if(user){
      try{
        currentUser = user;
        currentProfile = await loadOrCreateProfile(user, "", "");
        await loadAppSettingsSafe();
        await showApp();
      } catch(err){
        console.error(err);
        toast("Could not load your profile: " + err.message, "error");
        showLogin();
      }
    } else {
      currentUser = null;
      currentProfile = null;
      showLogin();
    }
  });
}

document.addEventListener("DOMContentLoaded", init);

})();
