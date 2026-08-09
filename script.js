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
const FLAT_TYPES = ["1 RK","1 BHK","2 BHK","3 BHK","4 BHK","Penthouse","Office"];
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
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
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
      f("leadRef","Lead","select-ref",{ref:"leads__newlead", refLabel:["leadName","phone"], required:true,
        autoFillTargets:[ {targetField:"customerName", sourceField:"leadName"} ]}),
      f("customerName","Customer Name","text",{required:true}),
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
      f("conversionDate","Conversion Date","date"),
      f("bookingAmount","Booking Amount (₹)","number",{suggestFrom:{field:"unitRef", collection:"projects__unit", sourceField:"totalConsideration"}}),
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
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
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
    { id:"master", label:"Firm Master", fields:[
      f("projectName","Firm Name","text",{required:true}),
      f("location","Location","text"),
      f("projectType","Firm Type","select",{options:["Residential","Commercial","Mixed Use","Township"]}),
      f("totalArea","Total Area (sq.ft)","number"),
      f("startDate","Start Date","date"),
      f("endDate","Expected Completion","date"),
      f("reraNo","RERA Registration No.","text"),
      f("status","Status","select",{options:["Planning","Under Construction","Completed","On Hold"]}),
    ]},
    { id:"tower", label:"Project Master", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("towerName","Project Name","text",{required:true}),
      f("totalFloors","Total Floors","number"),
      f("status","Status","select",{options:["Planning","Under Construction","Completed"]}),
    ]},
    { id:"wing", label:"Wing Master", fields:[
      f("towerRef","Project","select-ref",{ref:"projects__tower", refLabel:["towerName"], required:true}),
      f("wingName","Wing Name","text",{required:true}),
      f("unitsPerFloor","Units per Floor","number"),
    ]},
    { id:"floor", label:"Floor Master", fields:[
      f("towerRef","Project","select-ref",{ref:"projects__tower", refLabel:["towerName"], required:true}),
      f("wingRef","Wing","select-ref",{ref:"projects__wing", refLabel:["wingName"], filterBy:{field:"towerRef", match:"towerRef", parentLabel:"Project"}}),
      f("floorNumber","Floor Number","text",{required:true}),
      f("floorType","Floor Type","select",{options:["Podium","Typical","Terrace","Stilt","Basement"]}),
    ]},
    { id:"unit", label:"Unit Master", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("towerRef","Project","select-ref",{ref:"projects__tower", refLabel:["towerName"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
      f("floorRef","Floor","select-ref",{ref:"projects__floor", refLabel:["floorNumber"], filterBy:{field:"towerRef", match:"towerRef", parentLabel:"Project"}}),
      f("unitNo","Unit No.","text",{required:true}),
      f("unitType","Unit Type","select",{options:UNIT_TYPES}),
      f("carpetArea","Carpet Area (sq.ft)","number"),
      f("builtUpArea","Built-up Area (sq.ft)","number"),
      f("totalConsideration","Total Consideration (₹)","number"),
      f("status","Status","select",{options:["Available","Booked","Sold","Blocked"]}),
    ]},
  ]},

  { id:"inventory", label:"Inventory Management", icon:"◈", kind:"group", sections:[
    { id:"flat", label:"Flat Inventory", kind:"computed", computedType:"flatInventory" },
    { id:"shop", label:"Shop Inventory", kind:"computed", computedType:"shopInventory" },
    { id:"parking", label:"Parking Inventory", kind:"computed", computedType:"parkingInventory" },
    { id:"availability", label:"Availability Status", kind:"computed", computedType:"availabilityStatus" },
    { id:"bookingstatus", label:"Booking Status", kind:"computed", computedType:"unitBookingStatus" },
  ]},

  { id:"booking", label:"Booking Management", icon:"◈", kind:"group", sections:[
    { id:"form", label:"Booking Form", pdfKind:"booking", fields:[
      f("customerRef","Customer","select-ref",{ref:"customers__master", refLabel:["customerName","phone"], required:true,
        autoFillTargets:[ {targetField:"projectRef", sourceField:"projectRef"}, {targetField:"unitRef", sourceField:"unitRef"} ]}),
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"], required:true, filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
      f("unitTotalConsideration","Unit Total Consideration (₹)","number",{readOnlyComputed:{field:"unitRef", collection:"projects__unit", sourceField:"totalConsideration"}}),
      f("bookingDate","Booking Date","date",{required:true}),
      f("bookingAmount","Booking Amount (₹)","number",{suggestFrom:{field:"unitRef", collection:"projects__unit", sourceField:"totalConsideration"}}),
      f("salesExecutive","Sales Executive","text"),
      f("paymentPlan","Payment Plan","select",{options:["Down Payment","Construction Linked","Time Linked","Subvention"]}),
    ]},
    { id:"allotment", label:"Allotment Letter", pdfKind:"allotment", fields:[
      f("bookingRef","Booking","select-ref",{ref:"booking__form", refLabel:["bookingDate","bookingAmount"], required:true,
        autoFillTargets:[ {targetField:"customerRef", sourceField:"customerRef"}, {targetField:"unitRef", sourceField:"unitRef"} ]}),
      f("customerRef","Customer","select-ref",{ref:"customers__master", refLabel:["customerName","phone"], required:true}),
      f("unitRef","Unit","select-ref",{ref:"projects__unit", refLabel:["unitNo","unitType"], required:true}),
      f("letterDate","Letter Date","date",{required:true}),
      f("allotmentAmount","Allotment / Consideration Amount (₹)","number",{suggestFrom:{field:"unitRef", collection:"projects__unit", sourceField:"totalConsideration"}}),
      f("terms","Terms & Conditions (optional)","textarea"),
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
    { id:"receipts", label:"Receipts", pdfKind:"receipt", fields:[
      f("bookingRef","Booking","select-ref",{ref:"booking__form", refLabel:["bookingDate","bookingAmount"], required:true}),
      f("receiptNo","Receipt No.","text",{required:true}),
      f("date","Date","date",{required:true}),
      f("amount","Amount (₹)","number",{required:true}),
      f("mode","Mode of Payment","select",{options:PAYMENT_MODE}),
      f("receivedBy","Received By","text"),
    ]},
    { id:"outstanding", label:"Outstanding Amount", kind:"computed", computedType:"outstanding" },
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
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("collectedAmount","Collected Amount (₹)","number",{required:true}),
      f("mode","Mode","select",{options:PAYMENT_MODE}),
      f("collectedBy","Collected By","text"),
    ]},
  ]},

  { id:"accounting", label:"Accounting & Finance", icon:"◈", kind:"group", sections:[
    { id:"cashbook", label:"Cash Book", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("towerRef","Project","select-ref",{ref:"projects__tower", refLabel:["towerName"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
      f("date","Date","date",{required:true}),
      f("particulars","Particulars","text",{required:true}),
      f("voucherNo","Voucher No.","text"),
      f("debit","Debit (₹)","number"),
      f("credit","Credit (₹)","number"),
      f("balance","Balance (₹)","number"),
    ]},
    { id:"bankbook", label:"Bank Book", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("towerRef","Project","select-ref",{ref:"projects__tower", refLabel:["towerName"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
      f("date","Date","date",{required:true}),
      f("bankName","Bank Name","text"),
      f("particulars","Particulars","text",{required:true}),
      f("chequeNo","Cheque / Ref No.","text"),
      f("debit","Debit (₹)","number"),
      f("credit","Credit (₹)","number"),
      f("balance","Balance (₹)","number"),
    ]},
    { id:"journal", label:"Journal Entries", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("towerRef","Project","select-ref",{ref:"projects__tower", refLabel:["towerName"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
      f("date","Date","date",{required:true}),
      f("entryNo","Entry No.","text",{required:true}),
      f("accountDebit","Account Debited","text"),
      f("accountCredit","Account Credited","text"),
      f("amount","Amount (₹)","number"),
      f("narration","Narration","textarea"),
    ]},
    { id:"ledger", label:"Ledger", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("towerRef","Project","select-ref",{ref:"projects__tower", refLabel:["towerName"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
      f("date","Date","date",{required:true}),
      f("accountName","Account Name","text",{required:true}),
      f("particulars","Particulars","text"),
      f("debit","Debit (₹)","number"),
      f("credit","Credit (₹)","number"),
      f("balance","Balance (₹)","number"),
    ]},
    { id:"sales", label:"Other Sale Amount", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("towerRef","Project","select-ref",{ref:"projects__tower", refLabel:["towerName"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
      f("date","Date","date",{required:true}),
      f("customerName","Customer / Party Name","text"),
      f("invoiceNo","Invoice / Reference No.","text"),
      f("saleAmount","Other Sale Amount (₹)","number",{required:true}),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"capital", label:"Capital Amount", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("towerRef","Project","select-ref",{ref:"projects__tower", refLabel:["towerName"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
      f("date","Date","date",{required:true}),
      f("partnerName","Partner / Owner Name","text"),
      f("capitalType","Capital Type","select",{options:["Self Capital","Equity Infusion","Investor Funds","Withdrawal"]}),
      f("capitalAmount","Amount (₹)","number",{required:true}),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"loan", label:"Loan Amount", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("towerRef","Project","select-ref",{ref:"projects__tower", refLabel:["towerName"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
      f("date","Date","date",{required:true}),
      f("lenderName","Lender / Bank Name","text"),
      f("loanType","Loan Type","select",{options:["Bank Loan","Investor Loan","Private Loan","Other"]}),
      f("loanAmount","Loan Amount (₹)","number",{required:true}),
      f("interestRate","Interest Rate (% p.a.)","number"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"loanrepayment", label:"Loan Repayment", fields:[
      f("loanRef","Loan","select-ref",{ref:"accounting__loan", refLabel:["lenderName","loanAmount"], required:true}),
      f("date","Repayment Date","date",{required:true}),
      f("amount","Amount Repaid (₹)","number",{required:true}),
      f("mode","Payment Mode","select",{options:PAYMENT_MODE}),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"pnl", label:"Profit & Loss", kind:"computed", computedType:"profitLoss" },
    { id:"balancesheet", label:"Balance Sheet", kind:"computed", computedType:"balanceSheet" },
    { id:"gst", label:"GST Reports", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("towerRef","Project","select-ref",{ref:"projects__tower", refLabel:["towerName"], filterBy:{field:"projectRef", match:"projectRef", parentLabel:"Firm"}}),
      f("period","Return Period","text",{required:true, placeholder:"e.g. Jul 2026"}),
      f("gstin","GSTIN","text"),
      f("outputGst","Output GST (₹)","number"),
      f("inputGst","Input GST (₹)","number"),
      f("netGst","Net GST Payable (₹)","number"),
      f("filingStatus","Filing Status","select",{options:["Not Filed","Filed","Late Filed"]}),
    ]},
    { id:"fundsummary", label:"Sale, Capital & Loan Summary", kind:"computed", computedType:"fundSummary" },
  ]},

  { id:"construction", label:"Construction Management", icon:"◈", kind:"group", sections:[
    { id:"dpr", label:"DPR (Daily Progress Report)", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("date","Report Date","date",{required:true}),
      f("workDone","Work Done Today","textarea"),
      f("laborCount","Labour Count","number"),
      f("materialUsed","Material Used","text"),
      f("weather","Weather Condition","select",{options:["Clear","Cloudy","Rain","Extreme Heat","Storm"]}),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"siteupdates", label:"Site Updates", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("date","Date","date"),
      f("updateType","Update Type","select",{options:["Milestone","Safety","Quality","Delay","General"]}),
      f("description","Description","textarea"),
      f("reportedBy","Reported By","text"),
    ]},
    { id:"progress", label:"Progress Tracking", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("milestone","Milestone","text",{required:true}),
      f("plannedDate","Planned Date","date"),
      f("actualDate","Actual Date","date"),
      f("percentComplete","% Complete","number"),
      f("status","Status","select",{options:["Not Started","In Progress","Completed","Delayed"]}),
    ]},
  ]},

  { id:"procurement", label:"Procurement & Materials", icon:"◈", kind:"group", sections:[
    { id:"po", label:"Purchase Orders", fields:[
      f("poNo","PO Number","text",{required:true}),
      f("vendorRef","Vendor","select-ref",{ref:"procurement__vendor", refLabel:["vendorName"]}),
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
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
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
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

  { id:"administration", label:"Administration", icon:"◈", kind:"group", sections:[
    { id:"contractorbills", label:"Contractor Bills", dataKey:"construction__contractorbills", fields:[
      f("contractorName","Contractor Name","text",{required:true}),
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("billNo","Bill No.","text",{required:true}),
      f("billDate","Bill Date","date"),
      f("amount","Amount (₹)","number"),
      f("status","Status","select",{options:["Pending","Verified","Approved","Paid"]}),
    ]},
    { id:"contractorpayments", label:"Contractor Payments", dataKey:"construction__contractorpayments", fields:[
      f("billRef","Contractor Bill","select-ref",{ref:"construction__contractorbills", refLabel:["billNo","contractorName"], required:true}),
      f("date","Payment Date","date",{required:true}),
      f("amount","Amount Paid (₹)","number",{required:true}),
      f("mode","Payment Mode","select",{options:PAYMENT_MODE}),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"workorders", label:"Work Orders", dataKey:"construction__workorders", fields:[
      f("workOrderNo","Work Order No.","text",{required:true}),
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("contractorName","Contractor Name","text"),
      f("scope","Scope of Work","textarea"),
      f("amount","Work Order Amount (₹)","number"),
      f("startDate","Start Date","date"),
      f("endDate","End Date","date"),
      f("status","Status","select",{options:["Issued","In Progress","Completed","Terminated"]}),
    ]},
    { id:"contractorbalance", label:"Contractor Paid Bill & Balance", kind:"computed", computedType:"contractorPayments" },
    { id:"vendor", label:"Vendor Management", dataKey:"procurement__vendor", fields:[
      f("vendorName","Vendor Name","text",{required:true}),
      f("category","Category","select",{options:["Cement","Steel","Electrical","Plumbing","Sanitary","Tiles","Paint","Hardware","Others"]}),
      f("contactPerson","Contact Person","text"),
      f("phone","Phone","tel"),
      f("email","Email","email"),
      f("gstin","GSTIN","text"),
      f("address","Address","textarea"),
    ]},
    { id:"materialpayments", label:"Material Payments", dataKey:"procurement__materialpayments", fields:[
      f("poRef","Purchase Order","select-ref",{ref:"procurement__po", refLabel:["poNo"], required:true}),
      f("date","Payment Date","date",{required:true}),
      f("amount","Amount Paid (₹)","number",{required:true}),
      f("mode","Payment Mode","select",{options:PAYMENT_MODE}),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"materialbalance", label:"Material Bill Paid & Balance", kind:"computed", computedType:"materialPayments" },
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
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("date","Date","date",{required:true}),
      f("status","Status","select",{options:["Present","Absent","Half Day"]}),
      f("shift","Shift","select",{options:["Day","Night"]}),
    ]},
    { id:"payments", label:"Labour Payments", fields:[
      f("labourName","Labour Name","text",{required:true}),
      f("contractorName","Contractor Name","text"),
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("date","Date","date",{required:true}),
      f("amount","Amount (₹)","number"),
      f("mode","Mode","select",{options:PAYMENT_MODE}),
    ]},
    { id:"contractortracking", label:"Contractor Labour Tracking", fields:[
      f("contractorName","Contractor Name","text",{required:true}),
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"]}),
      f("date","Date","date"),
      f("totalLabour","Total Labour Count","number"),
      f("skilled","Skilled","number"),
      f("unskilled","Unskilled","number"),
    ]},
  ]},

  { id:"rera", label:"RERA Management", icon:"◈", kind:"group", sections:[
    { id:"registration", label:"Project Registration", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("reraNo","RERA Registration No.","text",{required:true}),
      f("registrationDate","Registration Date","date"),
      f("validTill","Valid Till","date"),
      f("status","Status","select",{options:["Applied","Registered","Renewed","Expired"]}),
    ]},
    { id:"documents", label:"RERA Documents", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("docType","Document Type","select",{options:["Title Deed","Layout Plan","Building Plan","NOC","Commencement Certificate","Other"]}),
      f("docNo","Document No.","text"),
      f("uploadDate","Upload Date","date"),
      f("file","Attach File","file"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"compliance", label:"Compliance Tracker", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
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

  { id:"budget", label:"Budget & Cost Estimate", icon:"◈", kind:"group", sections:[
    { id:"estimate", label:"Project Budget Estimate", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("costCategory","Cost Category","select",{options:["Land Cost","Development Charge & Other","Legal / Stamp Duty","Construction Cost","Cement","Steel / TMT","Bricks","Sand / Crush Sand","Metal / Aggregate","Plumbing Material","Electrical Material","Labour Wages","Contractor Payment","Site Office Expense","Digital Marketing","MSEB / Water Charges","Lift & Fire Safety","Loans / Investment Interest","Contingency","Other"]}),
      f("estimatedAmount","Estimated Amount (₹)","number",{required:true}),
      f("estimateDate","Estimate Date","date"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"actual", label:"Actual Cost Tracking", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("costCategory","Cost Category","select",{options:["Land Cost","Development Charge & Other","Legal / Stamp Duty","Construction Cost","Cement","Steel / TMT","Bricks","Sand / Crush Sand","Metal / Aggregate","Plumbing Material","Electrical Material","Labour Wages","Contractor Payment","Site Office Expense","Digital Marketing","MSEB / Water Charges","Lift & Fire Safety","Loans / Investment Interest","Contingency","Other"]}),
      f("actualAmount","Actual Amount (₹)","number",{required:true}),
      f("date","Date","date"),
      f("vendor","Vendor / Paid To","text"),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"salestarget", label:"Sales Target / Estimate", fields:[
      f("projectRef","Firm","select-ref",{ref:"projects__master", refLabel:["projectName"], required:true}),
      f("estimatedSales","Estimated Sales Value (₹)","number",{required:true}),
      f("targetPeriod","Target Period","text",{placeholder:"e.g. FY 2026-27"}),
      f("remarks","Remarks","textarea"),
    ]},
    { id:"sales", label:"Sales Budget vs Actual", kind:"computed", computedType:"salesBudget" },
    { id:"projectdashboard", label:"Project Dashboard", kind:"computed", computedType:"projectDashboard" },
    { id:"summary", label:"Budget vs Actual Summary", kind:"computed", computedType:"budgetSummary" },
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
// A section can optionally set "dataKey" to keep using an existing
// collection even if it's been moved to a different sidebar module later —
// this preserves already-saved data instead of orphaning it.
NAV.forEach(mod=>{
  if(!mod.sections) return;
  mod.sections.forEach(sec=>{
    if(sec.fields){
      keyMap[sec.dataKey || (mod.id+"__"+sec.id)] = { mod, sec };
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
      const statusInput = document.getElementById(`statusfilter-${key}`);
      renderTable(info.mod, info.sec, key, searchInput ? searchInput.value : "", statusInput ? statusInput.value : "");
    }
    return;
  }
  if(key === "team_members" && currentRoute.moduleId === "settings" && currentRoute.sectionId === "team" && typeof window.__teamMembersRedraw === "function"){
    window.__teamMembersRedraw();
    return;
  }
  const OUTSTANDING_DEPENDENCIES = ["booking__form","payments__receipts","projects__unit"];
  if(OUTSTANDING_DEPENDENCIES.includes(key) && currentRoute.moduleId === "payments" && currentRoute.sectionId === "outstanding"){
    renderRoute();
    return;
  }
  const INVENTORY_COMPUTED_SECTIONS = ["flat","shop","parking","availability","bookingstatus"];
  const INVENTORY_DEPENDENCIES = ["projects__unit","projects__master","projects__tower","projects__floor","booking__form"];
  if(INVENTORY_DEPENDENCIES.includes(key) && currentRoute.moduleId === "inventory" && INVENTORY_COMPUTED_SECTIONS.includes(currentRoute.sectionId)){
    renderRoute();
    return;
  }
  if(["accounting__sales","accounting__capital","accounting__loan","projects__master","projects__unit"].includes(key) && currentRoute.moduleId === "accounting" && currentRoute.sectionId === "fundsummary"){
    renderRoute();
    return;
  }
  const PNL_BS_DEPENDENCIES = [
    "projects__master","projects__unit","budget__actual","construction__contractorbills","construction__workorders",
    "procurement__po","accounting__sales","payments__receipts","booking__form","accounting__capital","accounting__loan",
    "accounting__loanrepayment","construction__contractorpayments","procurement__materialpayments",
  ];
  if(PNL_BS_DEPENDENCIES.includes(key) && currentRoute.moduleId === "accounting" && (currentRoute.sectionId === "pnl" || currentRoute.sectionId === "balancesheet")){
    renderRoute();
    return;
  }
  if((key === "construction__contractorbills" || key === "construction__contractorpayments") && currentRoute.moduleId === "administration" && currentRoute.sectionId === "contractorbalance"){
    renderRoute();
    return;
  }
  if((key === "procurement__po" || key === "procurement__vendor" || key === "procurement__materialpayments") && currentRoute.moduleId === "administration" && currentRoute.sectionId === "materialbalance"){
    renderRoute();
    return;
  }
  const BUDGET_DEPENDENCIES = ["projects__master","projects__unit","budget__estimate","budget__actual","budget__salestarget","booking__form","payments__receipts"];
  if(BUDGET_DEPENDENCIES.includes(key) && currentRoute.moduleId === "budget" && (currentRoute.sectionId === "sales" || currentRoute.sectionId === "summary" || currentRoute.sectionId === "projectdashboard")){
    renderRoute();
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
    } else {
      // If permissions were customized and saved BEFORE a new module (like
      // "Administration") existed, that module would be missing from every
      // role's saved list and silently disappear from their sidebar. Backfill
      // any newly added module into every role's allowed list by default —
      // the Chairman/Owner can still turn it off later under Permissions.
      const allModuleIds = NAV.filter(n=>n.id!=="dashboard").map(n=>n.id);
      let changed = false;
      appSettings.roles.forEach(role=>{
        if(!appSettings.permissions[role]){
          appSettings.permissions[role] = allModuleIds.slice();
          changed = true;
        } else {
          allModuleIds.forEach(mid=>{
            if(!appSettings.permissions[role].includes(mid)){
              appSettings.permissions[role].push(mid);
              changed = true;
            }
          });
        }
      });
      if(changed) await saveAppSettings();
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

// Only these two roles may edit or delete any record anywhere in the ERP.
// Everyone else can still add new entries, but cannot modify or remove
// records that are already saved — keeping a clean, tamper-proof history.
const EDIT_DELETE_ROLES = ["Chairman / Owner","Director"];
function canEditDelete(){
  return !!(currentProfile && EDIT_DELETE_ROLES.includes(currentProfile.role));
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
  document.querySelectorAll(".mtab[data-mod]").forEach(b=>{
    b.classList.toggle("active", b.dataset.mod === currentRoute.moduleId);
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
  } else if(sec.kind === "computed"){
    renderComputedSection(mod, sec);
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

function refOptionsHtml(field, selectedId, filterValue){
  let refData = getData(field.ref);
  if(field.filterBy){
    // Cascading dropdown: only show options whose parent matches the
    // sibling field's current value (e.g. only Projects belonging to the
    // selected Firm, or only Floors belonging to the selected Project).
    if(!filterValue){
      return `<option value="">— Select ${esc(field.filterBy.parentLabel||"parent")} first —</option>`;
    }
    refData = refData.filter(r => r[field.filterBy.match] === filterValue);
    if(!refData.length){
      return `<option value="">No records found for this ${esc(field.filterBy.parentLabel||"parent")} yet</option>`;
    }
  }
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
    const filterAttr = field.filterBy ? `data-filter-by="${esc(field.filterBy.field)}"` : "";
    inner = `<select id="${id}" ${req} ${filterAttr}>${refOptionsHtml(field, value, null)}</select>`;
  } else if(field.type === "textarea"){
    inner = `<textarea id="${id}" ${req} placeholder="${esc(field.placeholder||"")}">${esc(value||"")}</textarea>`;
  } else if(field.type === "file"){
    inner = `<input type="file" id="${id}" data-field="${field.name}" />
      <div class="muted" style="font-size:11px;margin-top:4px;" id="${id}-existing">${value && value.name ? "Current file: "+esc(value.name) : ""}</div>`;
  } else {
    const readOnlyAttr = field.readOnlyComputed ? `readonly style="background:var(--surface-2);opacity:.75;cursor:not-allowed;"` : "";
    inner = `<input type="${field.type}" id="${id}" ${req} ${readOnlyAttr} placeholder="${esc(field.placeholder||"")}" value="${esc(field.type==='number'? (value===0?0:(value||"")) : (value||""))}" ${field.type==='number'?'step="any"':""} />`;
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

// Wires up cascading dropdowns — e.g. once a Firm is chosen, the Project
// dropdown in the same form only lists Projects belonging to that Firm; once
// a Project is chosen, the Floor dropdown only lists Floors under it. This
// stops the same floor numbers (or units) from every project appearing
// mixed together in one long, confusing list.
function bindCascadingSelects(mod, sec, key){
  sec.fields.forEach(fl=>{
    if(fl.type !== "select-ref" || !fl.filterBy) return;
    const sourceEl = document.getElementById(`f-${key}-${fl.filterBy.field}`);
    const targetEl = document.getElementById(`f-${key}-${fl.name}`);
    if(!sourceEl || !targetEl) return;
    sourceEl.addEventListener("change", ()=>{
      targetEl.innerHTML = refOptionsHtml(fl, "", sourceEl.value);
    });
  });
}

// Auto-fills read-only fields (like "Unit Total Consideration") the moment
// the sibling dropdown they depend on (like "Unit") changes — pure display
// convenience so the person can see the unit's full price right there in
// the Booking Form, without needing to look it up separately.
function bindComputedNumberFields(mod, sec, key){
  sec.fields.forEach(fl=>{
    if(fl.type !== "number" || !fl.readOnlyComputed) return;
    const sourceEl = document.getElementById(`f-${key}-${fl.readOnlyComputed.field}`);
    const targetEl = document.getElementById(`f-${key}-${fl.name}`);
    if(!sourceEl || !targetEl) return;
    const updateValue = ()=>{
      const refData = getData(fl.readOnlyComputed.collection);
      const rec = refData.find(r=>r.id === sourceEl.value);
      targetEl.value = rec ? (rec[fl.readOnlyComputed.sourceField] || "") : "";
    };
    sourceEl.addEventListener("change", updateValue);
  });
  // Suggest fields: a plain editable number that pre-fills once (only if
  // still empty) from a related record, e.g. Booking Amount suggested from
  // the selected Unit's Total Consideration — the person can still type
  // their own number over it.
  sec.fields.forEach(fl=>{
    if(fl.type !== "number" || !fl.suggestFrom) return;
    const sourceEl = document.getElementById(`f-${key}-${fl.suggestFrom.field}`);
    const targetEl = document.getElementById(`f-${key}-${fl.name}`);
    if(!sourceEl || !targetEl) return;
    sourceEl.addEventListener("change", ()=>{
      if(targetEl.value) return; // don't overwrite something already typed
      const refData = getData(fl.suggestFrom.collection);
      const rec = refData.find(r=>r.id === sourceEl.value);
      if(rec && rec[fl.suggestFrom.sourceField]){
        targetEl.value = rec[fl.suggestFrom.sourceField];
      }
    });
  });
}

// Auto-fills related dropdowns/text fields once a "source" selection is
// made, using details already captured elsewhere — e.g. picking a Customer
// in the Booking Form automatically fills in the Firm and Unit that were
// already linked to that customer under Customer Master, so nothing needs
// to be typed twice. Cascading (Firm→Project→Unit) filters are refreshed in
// the right order so the final selected value is always valid.
function bindAutoFillSelects(mod, sec, key){
  sec.fields.forEach(sourceField=>{
    if(sourceField.type !== "select-ref" || !sourceField.autoFillTargets) return;
    const sourceEl = document.getElementById(`f-${key}-${sourceField.name}`);
    if(!sourceEl) return;
    sourceEl.addEventListener("change", ()=>{
      const refData = getData(sourceField.ref);
      const rec = refData.find(r=>r.id === sourceEl.value);
      if(!rec) return;
      sourceField.autoFillTargets.forEach(t=>{
        const val = rec[t.sourceField];
        if(!val) return;
        const targetField = sec.fields.find(f=>f.name === t.targetField);
        const targetEl = document.getElementById(`f-${key}-${t.targetField}`);
        if(!targetField || !targetEl) return;
        if(targetField.type === "select-ref"){
          targetEl.value = val;
          targetEl.dispatchEvent(new Event("change")); // refresh any cascade depending on this field
        } else if(!targetEl.value){
          targetEl.value = val; // text/number fields: only fill if still empty
        }
      });
    });
  });
}

function getStatusField(sec){
  return sec.fields.find(fl=>fl.name === "status" && fl.type === "select");
}

// When picking a record that already "knows" other useful info (e.g. a
// Customer that's already linked to a Firm and Unit, or a Booking that's
// already linked to a Customer and Unit), automatically fill in those
// sibling dropdowns too — so the same information never has to be
// re-selected by hand once it's been entered anywhere in the ERP.
function bindLinkedAutoFill(mod, sec, key){
  sec.fields.forEach(fl=>{
    if(fl.type !== "select-ref" || !fl.autoFillSiblings) return;
    const sourceEl = document.getElementById(`f-${key}-${fl.name}`);
    if(!sourceEl) return;
    sourceEl.addEventListener("change", ()=>{
      const refData = getData(fl.ref);
      const rec = refData.find(r=>r.id === sourceEl.value);
      if(!rec) return;
      fl.autoFillSiblings.forEach(link=>{
        const targetEl = document.getElementById(`f-${key}-${link.targetField}`);
        const val = rec[link.sourceField];
        if(!targetEl || val === undefined || val === null || val === "") return;
        targetEl.value = val;
        targetEl.dispatchEvent(new Event("change"));
      });
    });
  });
}

function renderGenericSection(mod, sec){
  const key = sec.dataKey || (mod.id + "__" + sec.id);
  const main = document.getElementById("mainContent");
  const statusField = getStatusField(sec);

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
        ${statusField ? `<select id="statusfilter-${key}" style="border:1px solid var(--border);background:var(--surface-2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;">
          <option value="">All ${esc(statusField.label)}</option>
          ${statusField.options.map(o=>`<option value="${esc(o)}">${esc(o)}</option>`).join("")}
        </select>` : ""}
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
  bindCascadingSelects(mod, sec, key);
  bindComputedNumberFields(mod, sec, key);
  bindAutoFillSelects(mod, sec, key);

  document.getElementById(`save-${key}`).addEventListener("click", ()=> saveRecord(mod, sec, key));
  document.getElementById(`cancel-${key}`).addEventListener("click", ()=> cancelEdit(mod, sec, key));
  const runFilter = ()=>{
    const term = document.getElementById(`search-${key}`).value;
    const statusVal = statusField ? document.getElementById(`statusfilter-${key}`).value : "";
    renderTable(mod, sec, key, term, statusVal);
  };
  document.getElementById(`search-${key}`).addEventListener("input", runFilter);
  if(statusField){
    document.getElementById(`statusfilter-${key}`).addEventListener("change", runFilter);
  }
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
    const searchEl = document.getElementById(`search-${key}`);
    const statusEl = document.getElementById(`statusfilter-${key}`);
    renderTable(mod, sec, key, searchEl ? searchEl.value : "", statusEl ? statusEl.value : "");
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
  if(!canEditDelete()){ toast("Only the Chairman/Owner or Director can edit records.", "error"); return; }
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
      const filterVal = fl.filterBy ? rec[fl.filterBy.field] : null;
      input.innerHTML = refOptionsHtml(fl, rec[fl.name], filterVal);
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
  if(!canEditDelete()){ toast("Only the Chairman/Owner or Director can delete records.", "error"); return; }
  if(!confirm("Delete this record permanently? This cannot be undone.")) return;
  try{
    await deleteRecordDoc(key, id);
    toast("Record deleted");
    const searchEl = document.getElementById(`search-${key}`);
    const statusEl = document.getElementById(`statusfilter-${key}`);
    renderTable(mod, sec, key, searchEl ? searchEl.value : "", statusEl ? statusEl.value : "");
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

function renderTable(mod, sec, key, term, statusFilter){
  const tbody = document.getElementById(`tbody-${key}`);
  const countEl = document.getElementById(`count-${key}`);
  if(!tbody) return;
  const all = getData(key);
  let filtered = all.filter(r=>matchesSearch(r, sec, term));
  if(statusFilter){
    filtered = filtered.filter(r=>r.status === statusFilter);
  }
  countEl.textContent = `${filtered.length} of ${all.length} record${all.length===1?"":"s"}`;

  if(!filtered.length){
    tbody.innerHTML = `<tr class="table-empty-row"><td colspan="${sec.fields.length+2}">
      ${all.length ? "No records match your search/filter." : "No records yet. Use the form above to add the first entry."}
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
        <button class="edit-btn" data-act="view" data-id="${rec.id}" style="background:var(--info-bg);color:var(--info);">👁 View</button>
        ${sec.pdfKind ? `<button class="edit-btn" data-act="pdf" data-id="${rec.id}" style="background:var(--gold-100);color:var(--gold-500);">📄 PDF</button>` : ""}
        ${canEditDelete() ? `<button class="edit-btn" data-act="edit" data-id="${rec.id}">Edit</button>` : ""}
        ${canEditDelete() ? `<button class="del-btn" data-act="del" data-id="${rec.id}">Delete</button>` : ""}
      </td>
    </tr>`;
  }).join("");

  tbody.querySelectorAll("[data-act='edit']").forEach(b=> b.addEventListener("click", ()=> editRecord(mod, sec, key, b.dataset.id)));
  tbody.querySelectorAll("[data-act='del']").forEach(b=> b.addEventListener("click", ()=> deleteRecord(mod, sec, key, b.dataset.id)));
  tbody.querySelectorAll("[data-act='view']").forEach(b=> b.addEventListener("click", ()=>{
    const rec = getData(key).find(r=>r.id===b.dataset.id);
    if(rec) openRecordViewModal(mod, sec, rec);
  }));
  tbody.querySelectorAll("[data-act='pdf']").forEach(b=> b.addEventListener("click", ()=>{
    const rec = getData(key).find(r=>r.id===b.dataset.id);
    if(rec) generateRecordPDF(sec.pdfKind, rec);
  }));
}

// Read-only detail popup — used by the "View" button on every table row, so
// anyone (even roles without Edit/Delete rights) can see a record's full
// details, including any text that got truncated in the table cells.
function openRecordViewModal(mod, sec, rec){
  const overlay = document.getElementById("viewModalOverlay");
  const body = document.getElementById("viewModalBody");
  document.getElementById("viewModalTitle").textContent = sec.label + " — Details";

  let rows = sec.fields.map(fl=>{
    let v = rec[fl.name];
    if(fl.type === "select-ref") v = resolveRefLabel(fl, v);
    else if(fl.type === "file") v = (v && v.name) ? v.name : "—";
    else if(fl.type === "date") v = v ? fmtDate(v) : "—";
    else if(fl.type === "number") v = (v!==undefined && v!=="") ? Number(v).toLocaleString("en-IN") : "—";
    else v = v || "—";
    return `<div class="view-row"><div class="view-row-label">${esc(fl.label)}</div><div class="view-row-value">${esc(v)}</div></div>`;
  }).join("");
  rows += `<div class="view-row"><div class="view-row-label">Added On</div><div class="view-row-value">${fmtDate(rec.createdAt)}</div></div>`;

  body.innerHTML = rows;
  overlay.classList.remove("hidden");
}
function closeRecordViewModal(){
  document.getElementById("viewModalOverlay").classList.add("hidden");
}

function exportSectionCSV(mod, sec, key){
  const data = getData(key);
  if(!data.length){ toast("No data to export yet", "error"); return; }

  const searchInput = document.getElementById(`search-${key}`);
  const statusInput = document.getElementById(`statusfilter-${key}`);
  const term = searchInput ? searchInput.value : "";
  const statusVal = statusInput ? statusInput.value : "";

  let filtered = data.filter(r=>matchesSearch(r, sec, term));
  if(statusVal){ filtered = filtered.filter(r=>r.status === statusVal); }

  if(!filtered.length){ toast("No data matches your current search/filter", "error"); return; }

  const cols = sec.fields.map(fl=>fl.label);
  const rows = filtered.map(rec=> sec.fields.map(fl=>{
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

/* ============================== COMPUTED SECTIONS ===========================
   Sections that don't take manual entry — their numbers are worked out live
   from other modules' data, so they can never go out of sync with reality.
   ========================================================================== */

// Inventory Management no longer takes its own manual data entry — every row
// here is derived live from Projects Management → Unit Master, so a unit
// only ever needs to be entered once and automatically shows up as
// available/booked/sold inventory everywhere it's relevant.
function computeUnitInventoryRows(typeFilter){
  const units = getData("projects__unit");
  return units.filter(u=>typeFilter(u.unitType)).map(u=>({
    id: u.id,
    unitNo: u.unitNo,
    unitType: u.unitType,
    firm: resolveRefLabel(ref("projects__master", ["projectName"]), u.projectRef),
    project: resolveRefLabel(ref("projects__tower", ["towerName"]), u.towerRef),
    floor: resolveRefLabel(ref("projects__floor", ["floorNumber"]), u.floorRef),
    area: u.builtUpArea || u.carpetArea || "",
    totalConsideration: u.totalConsideration,
    status: u.status,
  }));
}
function computeFlatInventoryRows(){ return computeUnitInventoryRows(t=>FLAT_TYPES.includes(t)); }
function computeShopInventoryRows(){ return computeUnitInventoryRows(t=>t==="Shop"); }
function computeParkingInventoryRows(){ return computeUnitInventoryRows(t=>t==="Parking"); }
function computeAvailabilityStatusRows(){ return computeUnitInventoryRows(()=>true); }

function computeUnitBookingStatusRows(){
  const units = getData("projects__unit");
  const bookings = getData("booking__form");
  return units.map(u=>{
    const booking = bookings.find(b=>b.unitRef===u.id);
    return {
      id: u.id,
      unitNo: u.unitNo,
      unitType: u.unitType,
      firm: resolveRefLabel(ref("projects__master", ["projectName"]), u.projectRef),
      status: u.status,
      customer: booking ? resolveRefLabel(ref("customers__master", ["customerName","phone"]), booking.customerRef) : "—",
      bookingDate: booking ? booking.bookingDate : null,
    };
  });
}

// Shared read-only, searchable, CSV-exportable table renderer for every
// auto-computed Inventory view above. Includes a Status filter so you can
// export just the Available, Booked, Sold, or Blocked units if you want.
function renderInventoryComputedView(mod, sec, computeFn, columns, hint, filename){
  const main = document.getElementById("mainContent");
  let html = renderSubtabs(mod, sec.id);
  const statusOptions = ["Available","Booked","Sold","Blocked"];
  html += `<div class="card">
    <div class="card-head"><div><h3>${esc(sec.label)}</h3><p class="hint">${esc(hint)}</p></div></div>
    <div class="table-toolbar">
      <input type="text" id="inv-search-${sec.id}" placeholder="Search..." />
      <select id="inv-status-${sec.id}" style="border:1px solid var(--border);background:var(--surface-2);color:var(--text);padding:9px 12px;border-radius:8px;font-size:13px;">
        <option value="">All Status</option>
        ${statusOptions.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join("")}
      </select>
      <button class="btn btn-outline-gold btn-sm" id="inv-export-${sec.id}" type="button">Export CSV</button>
      <span class="table-count" id="inv-count-${sec.id}"></span>
    </div>
    <div class="table-scroll"><table class="data-table">
      <thead><tr>${columns.map(c=>`<th>${esc(c.h)}</th>`).join("")}</tr></thead>
      <tbody id="inv-tbody-${sec.id}"></tbody>
    </table></div>
  </div>`;
  main.innerHTML = html;
  bindSubtabs(main);

  function getFilteredRows(){
    let rows = computeFn();
    const term = document.getElementById(`inv-search-${sec.id}`).value;
    const statusVal = document.getElementById(`inv-status-${sec.id}`).value;
    if(statusVal){
      rows = rows.filter(r=>r.status === statusVal);
    }
    if(term){
      const t = term.toLowerCase();
      rows = rows.filter(r=>columns.some(c=>String(c.get(r)||"").toLowerCase().includes(t)));
    }
    return rows;
  }

  function draw(){
    const rows = getFilteredRows();
    document.getElementById(`inv-count-${sec.id}`).textContent = `${rows.length} unit${rows.length===1?"":"s"}`;
    const tbody = document.getElementById(`inv-tbody-${sec.id}`);
    tbody.innerHTML = rows.length ? rows.map(r=>`<tr>${columns.map(c=>{
      const v = c.get(r);
      if(c.badge) return `<td><span class="badge ${badgeClass(v)}">${v?esc(v):"—"}</span></td>`;
      if(c.money) return `<td>${v?fmtMoney(v):"—"}</td>`;
      if(c.date) return `<td>${v?fmtDate(v):"—"}</td>`;
      return `<td>${v===undefined||v===null||v===""?"—":esc(v)}</td>`;
    }).join("")}</tr>`).join("") : `<tr class="table-empty-row"><td colspan="${columns.length}">No units match. Add units under Projects Management → Unit Master — they'll appear here automatically.</td></tr>`;
  }
  document.getElementById(`inv-search-${sec.id}`).addEventListener("input", draw);
  document.getElementById(`inv-status-${sec.id}`).addEventListener("change", draw);
  document.getElementById(`inv-export-${sec.id}`).addEventListener("click", ()=>{
    const rows = getFilteredRows();
    if(!rows.length){ toast("No data to export yet","error"); return; }
    downloadCSV(filename, columns.map(c=>c.h), rows.map(r=>columns.map(c=>c.get(r))));
  });
  draw();
}

// Single source of truth for "Sale" everywhere in the ERP: whenever a unit
// in Unit Master is marked "Sold", its Total Consideration automatically
// counts as a sale for that unit's Firm — no separate manual sale entry
// needed. This feeds Accounting's Sale/Fund Summary, Budget's Sales Budget
// vs Actual, and the Project Dashboard, so all three always agree.
function computeSoldValueByFirmId(){
  const units = getData("projects__unit");
  const map = {};
  units.forEach(u=>{
    if(u.status !== "Sold") return;
    if(!map[u.projectRef]) map[u.projectRef] = { soldCount:0, totalSoldValue:0 };
    map[u.projectRef].soldCount += 1;
    map[u.projectRef].totalSoldValue += Number(u.totalConsideration)||0;
  });
  return map;
}

// Single source of truth for "Total Sale" per firm — combines every Sold
// unit's Total Consideration with any "Other Sale Amount" entries (for sales
// not captured by marking a unit Sold, e.g. corpus fund, extra charges).
// Every Sale-related view in the ERP (Fund Summary, Sales Budget vs Actual,
// Project Dashboard, Profit & Loss) reads from this one function.
function computeTotalSaleByFirmId(){
  const soldMap = computeSoldValueByFirmId();
  const otherSales = getData("accounting__sales");
  const map = {};
  Object.keys(soldMap).forEach(fid=>{ map[fid] = soldMap[fid].totalSoldValue; });
  otherSales.forEach(s=>{
    if(!s.projectRef) return;
    map[s.projectRef] = (map[s.projectRef]||0) + (Number(s.saleAmount)||0);
  });
  return map;
}

function computeFundSummaryByFirm(){
  const firms = getData("projects__master");
  const capital = getData("accounting__capital");
  const loans = getData("accounting__loan");
  const loanRepayments = getData("accounting__loanrepayment");
  const totalSaleMap = computeTotalSaleByFirmId();

  return firms.map(firm=>{
    const totalSale = totalSaleMap[firm.id] || 0;

    // Withdrawals reduce the net capital available — every other capital
    // type adds to it.
    const totalCapital = capital.filter(c=>c.projectRef===firm.id).reduce((s,r)=>{
      const amt = Number(r.capitalAmount)||0;
      return s + (r.capitalType === "Withdrawal" ? -amt : amt);
    }, 0);

    const loanTaken = loans.filter(l=>l.projectRef===firm.id).reduce((s,r)=>s+(Number(r.loanAmount)||0),0);
    const firmLoanIds = new Set(loans.filter(l=>l.projectRef===firm.id).map(l=>l.id));
    const loanRepaid = loanRepayments.filter(r=>firmLoanIds.has(r.loanRef)).reduce((s,r)=>s+(Number(r.amount)||0),0);
    const loanOutstanding = loanTaken - loanRepaid;

    return {
      name: firm.projectName || "(untitled)",
      totalSale, totalCapital, loanTaken, loanRepaid, loanOutstanding,
      grandTotal: totalSale + totalCapital + loanOutstanding,
    };
  }).filter(r=>r.grandTotal !== 0 || r.totalSale || r.totalCapital || r.loanTaken);
}

// Contractor balance grouped by CONTRACTOR NAME (for the Administration
// module's own "Contractor Paid Bill & Balance" list) — Total Billed now
// includes both Contractor Bills and Work Order amounts for that contractor,
// since a Work Order is also a committed/contracted amount.
function computeContractorPaymentRows(){
  const bills = getData("construction__contractorbills");
  const payments = getData("construction__contractorpayments");
  const workOrders = getData("construction__workorders");
  const groups = {};
  const ensure = (name)=>{
    if(!groups[name]) groups[name] = { name, totalBilled:0, totalPaid:0 };
    return groups[name];
  };
  bills.forEach(b=>{
    ensure(b.contractorName || "(Unnamed Contractor)").totalBilled += Number(b.amount)||0;
  });
  workOrders.forEach(w=>{
    ensure(w.contractorName || "(Unnamed Contractor)").totalBilled += Number(w.amount)||0;
  });
  payments.forEach(p=>{
    const bill = bills.find(b=>b.id===p.billRef);
    if(!bill) return;
    ensure(bill.contractorName || "(Unnamed Contractor)").totalPaid += Number(p.amount)||0;
  });
  return Object.values(groups).map(g=>({...g, balance: g.totalBilled - g.totalPaid}));
}

function computeMaterialPaymentRows(){
  const pos = getData("procurement__po");
  const payments = getData("procurement__materialpayments");
  const groups = {};
  pos.forEach(po=>{
    const vendorName = resolveRefLabel(ref("procurement__vendor", ["vendorName"]), po.vendorRef) || "(Unnamed Vendor)";
    if(!groups[vendorName]) groups[vendorName] = { name: vendorName, totalBilled:0, totalPaid:0 };
    groups[vendorName].totalBilled += Number(po.totalAmount)||0;
  });
  payments.forEach(p=>{
    const po = pos.find(x=>x.id===p.poRef);
    if(!po) return;
    const vendorName = resolveRefLabel(ref("procurement__vendor", ["vendorName"]), po.vendorRef) || "(Unnamed Vendor)";
    if(!groups[vendorName]) groups[vendorName] = { name: vendorName, totalBilled:0, totalPaid:0 };
    groups[vendorName].totalPaid += Number(p.amount)||0;
  });
  return Object.values(groups).map(g=>({...g, balance: g.totalBilled - g.totalPaid}));
}

// Firm-grouped versions of the two balances above (Contractor / Material),
// used to work out Liabilities on the auto-computed Balance Sheet — same
// underlying data, just totalled by Firm instead of by contractor/vendor.
function computeContractorBalanceByFirmId(){
  const bills = getData("construction__contractorbills");
  const payments = getData("construction__contractorpayments");
  const workOrders = getData("construction__workorders");
  const map = {};
  const ensure = (fid)=>{ if(!map[fid]) map[fid] = {billed:0, paid:0}; return map[fid]; };
  bills.forEach(b=>{ if(b.projectRef) ensure(b.projectRef).billed += Number(b.amount)||0; });
  workOrders.forEach(w=>{ if(w.projectRef) ensure(w.projectRef).billed += Number(w.amount)||0; });
  payments.forEach(p=>{
    const bill = bills.find(b=>b.id===p.billRef);
    if(bill && bill.projectRef) ensure(bill.projectRef).paid += Number(p.amount)||0;
  });
  return map;
}
function computeMaterialBalanceByFirmId(){
  const pos = getData("procurement__po");
  const payments = getData("procurement__materialpayments");
  const map = {};
  const ensure = (fid)=>{ if(!map[fid]) map[fid] = {billed:0, paid:0}; return map[fid]; };
  pos.forEach(po=>{ if(po.projectRef) ensure(po.projectRef).billed += Number(po.totalAmount)||0; });
  payments.forEach(p=>{
    const po = pos.find(x=>x.id===p.poRef);
    if(po && po.projectRef) ensure(po.projectRef).paid += Number(p.amount)||0;
  });
  return map;
}

// Auto-computed Profit & Loss, per firm — Income is Total Sale (Sold units +
// Other Sale), Expense is every real cost bucket entered elsewhere
// (Actual Cost Tracking, Contractor Bills/Work Orders, Purchase Orders).
function computeProfitLossByFirm(){
  const firms = getData("projects__master");
  const actualCosts = getData("budget__actual");
  const bills = getData("construction__contractorbills");
  const workOrders = getData("construction__workorders");
  const pos = getData("procurement__po");
  const totalSaleMap = computeTotalSaleByFirmId();

  return firms.map(firm=>{
    const income = totalSaleMap[firm.id] || 0;
    const budgetActual = actualCosts.filter(a=>a.projectRef===firm.id).reduce((s,a)=>s+(Number(a.actualAmount)||0),0);
    const contractorCost = bills.filter(b=>b.projectRef===firm.id).reduce((s,b)=>s+(Number(b.amount)||0),0)
      + workOrders.filter(w=>w.projectRef===firm.id).reduce((s,w)=>s+(Number(w.amount)||0),0);
    const materialCost = pos.filter(p=>p.projectRef===firm.id).reduce((s,p)=>s+(Number(p.totalAmount)||0),0);
    const expense = budgetActual + contractorCost + materialCost;
    return {
      name: firm.projectName || "(untitled)",
      income, budgetActual, contractorCost, materialCost, expense,
      netProfit: income - expense,
    };
  }).filter(r=>r.income>0 || r.expense>0);
}

// Auto-computed Balance Sheet, per firm — a simplified but genuinely
// data-derived snapshot: Assets (cash collected + receivables still due +
// unsold inventory value), Liabilities (outstanding loan + contractor/vendor
// dues), and Equity (net capital + retained profit).
function computeBalanceSheetByFirm(){
  const firms = getData("projects__master");
  const units = getData("projects__unit");
  const receipts = getData("payments__receipts");
  const bookings = getData("booking__form");
  const capital = getData("accounting__capital");
  const loans = getData("accounting__loan");
  const loanRepayments = getData("accounting__loanrepayment");
  const outstandingRows = computeOutstandingRows();
  const contractorBalMap = computeContractorBalanceByFirmId();
  const materialBalMap = computeMaterialBalanceByFirmId();
  const pnlByFirm = computeProfitLossByFirm();

  return firms.map(firm=>{
    const firmUnits = units.filter(u=>u.projectRef===firm.id);
    const firmUnitIds = new Set(firmUnits.map(u=>u.id));
    const firmBookings = bookings.filter(b=>b.projectRef===firm.id || firmUnitIds.has(b.unitRef));
    const firmBookingIds = new Set(firmBookings.map(b=>b.id));

    const cashCollected = receipts.filter(r=>firmBookingIds.has(r.bookingRef)).reduce((s,r)=>s+(Number(r.amount)||0),0);
    const receivables = outstandingRows.filter(r=>firmBookingIds.has(r.id)).reduce((s,r)=>s+Math.max(0,r.outstanding),0);
    const unsoldInventory = firmUnits.filter(u=>u.status==="Available"||u.status==="Booked")
      .reduce((s,u)=>s+(Number(u.totalConsideration)||0),0);
    const assets = cashCollected + receivables + unsoldInventory;

    const loanTaken = loans.filter(l=>l.projectRef===firm.id).reduce((s,l)=>s+(Number(l.loanAmount)||0),0);
    const firmLoanIds = new Set(loans.filter(l=>l.projectRef===firm.id).map(l=>l.id));
    const loanRepaid = loanRepayments.filter(r=>firmLoanIds.has(r.loanRef)).reduce((s,r)=>s+(Number(r.amount)||0),0);
    const loanOutstanding = loanTaken - loanRepaid;
    const contractorDue = (contractorBalMap[firm.id] ? (contractorBalMap[firm.id].billed - contractorBalMap[firm.id].paid) : 0);
    const materialDue = (materialBalMap[firm.id] ? (materialBalMap[firm.id].billed - materialBalMap[firm.id].paid) : 0);
    const liabilities = loanOutstanding + Math.max(0,contractorDue) + Math.max(0,materialDue);

    const netCapital = capital.filter(c=>c.projectRef===firm.id).reduce((s,r)=>{
      const amt = Number(r.capitalAmount)||0;
      return s + (r.capitalType === "Withdrawal" ? -amt : amt);
    }, 0);
    const pnl = pnlByFirm.find(p=>p.name === firm.projectName);
    const retainedProfit = pnl ? pnl.netProfit : 0;
    const equity = netCapital + retainedProfit;

    return {
      name: firm.projectName || "(untitled)",
      cashCollected, receivables, unsoldInventory, assets,
      loanOutstanding, contractorDue: Math.max(0,contractorDue), materialDue: Math.max(0,materialDue), liabilities,
      netCapital, retainedProfit, equity,
    };
  }).filter(r=>r.assets>0 || r.liabilities>0 || r.equity!==0);
}

function renderPaymentSummaryView(mod, sec, computeFn, entityLabel, hint, filename){
  const main = document.getElementById("mainContent");
  let html = renderSubtabs(mod, sec.id);
  html += `<div class="card">
    <div class="card-head"><div><h3>${esc(sec.label)}</h3><p class="hint">${esc(hint)}</p></div></div>
    <div class="table-toolbar">
      <input type="text" id="pay-search-${sec.id}" placeholder="Search ${esc(entityLabel.toLowerCase())}..." />
      <button class="btn btn-outline-gold btn-sm" id="pay-export-${sec.id}" type="button">Export CSV</button>
      <span class="table-count" id="pay-count-${sec.id}"></span>
    </div>
    <div class="table-scroll"><table class="data-table">
      <thead><tr><th>${esc(entityLabel)}</th><th>Total Billed</th><th>Total Paid</th><th>Balance</th><th>Status</th></tr></thead>
      <tbody id="pay-tbody-${sec.id}"></tbody>
    </table></div>
  </div>`;
  main.innerHTML = html;
  bindSubtabs(main);

  function getFilteredRows(){
    let rows = computeFn();
    const term = document.getElementById(`pay-search-${sec.id}`).value;
    if(term){
      const t = term.toLowerCase();
      rows = rows.filter(r=>r.name.toLowerCase().includes(t));
    }
    return rows;
  }
  function draw(){
    const rows = getFilteredRows();
    document.getElementById(`pay-count-${sec.id}`).textContent = `${rows.length} ${entityLabel.toLowerCase()}${rows.length===1?"":"s"}`;
    const tbody = document.getElementById(`pay-tbody-${sec.id}`);
    tbody.innerHTML = rows.length ? rows.map(r=>{
      const cleared = r.balance <= 0;
      return `<tr>
        <td>${esc(r.name)}</td>
        <td>${fmtMoney(r.totalBilled)}</td>
        <td>${fmtMoney(r.totalPaid)}</td>
        <td><strong>${fmtMoney(r.balance)}</strong></td>
        <td><span class="badge ${cleared?'badge-success':'badge-warning'}">${cleared?'Cleared':'Balance Due'}</span></td>
      </tr>`;
    }).join("") : `<tr class="table-empty-row"><td colspan="5">No data yet — add bills to see paid/balance amounts here automatically.</td></tr>`;
  }
  document.getElementById(`pay-search-${sec.id}`).addEventListener("input", draw);
  document.getElementById(`pay-export-${sec.id}`).addEventListener("click", ()=>{
    const rows = getFilteredRows();
    if(!rows.length){ toast("No data to export yet","error"); return; }
    downloadCSV(filename, [entityLabel,"Total Billed","Total Paid","Balance"], rows.map(r=>[r.name, r.totalBilled, r.totalPaid, r.balance]));
  });
  draw();
}

function computeOutstandingRows(){
  const bookings = getData("booking__form");
  const receipts = getData("payments__receipts");
  const units = getData("projects__unit");

  return bookings.map(b=>{
    const unit = units.find(u=>u.id === b.unitRef);
    const totalDue = (unit && unit.totalConsideration) ? Number(unit.totalConsideration) : (Number(b.bookingAmount)||0);
    const totalPaid = receipts
      .filter(r=>r.bookingRef === b.id)
      .reduce((sum,r)=>sum + (Number(r.amount)||0), 0);
    const outstanding = totalDue - totalPaid;
    return {
      id: b.id,
      customer: resolveRefLabel(ref("customers__master", ["customerName","phone"]), b.customerRef),
      unit: resolveRefLabel(ref("projects__unit", ["unitNo","unitType"]), b.unitRef),
      bookingDate: b.bookingDate,
      totalDue, totalPaid, outstanding,
    };
  });
}

function computeBookingSummaryByFirm(){
  const firms = getData("projects__master");
  const bookings = getData("booking__form");
  const conversions = getData("leads__conversion");
  return firms.map(firm=>{
    const firmBookings = bookings.filter(b=>b.projectRef===firm.id);
    const totalValue = firmBookings.reduce((s,b)=>s+(Number(b.bookingAmount)||0),0);
    const firmConversions = conversions.filter(c=>c.projectRef===firm.id).length;
    return { name: firm.projectName || "(untitled)", count: firmBookings.length, totalValue, conversions: firmConversions };
  }).filter(r=>r.count>0 || r.conversions>0);
}

function computeSiteSummaryByFirm(){
  const firms = getData("projects__master");
  const dprEntries = getData("construction__dpr");
  const progressEntries = getData("construction__progress");
  const workOrders = getData("construction__workorders");
  return firms.map(firm=>{
    const firmDpr = dprEntries.filter(d=>d.projectRef===firm.id);
    const firmProgress = progressEntries.filter(p=>p.projectRef===firm.id);
    const avgProgress = firmProgress.length
      ? Math.round(firmProgress.reduce((s,p)=>s+(Number(p.percentComplete)||0),0)/firmProgress.length)
      : 0;
    const pendingWO = workOrders.filter(w=>w.projectRef===firm.id && w.status!=="Completed").length;
    return { name: firm.projectName || "(untitled)", dprCount: firmDpr.length, avgProgress, pendingWO };
  }).filter(r=>r.dprCount>0 || r.avgProgress>0 || r.pendingWO>0);
}

function computeAccountsSummaryByFirm(){
  const firms = getData("projects__master");
  const receipts = getData("payments__receipts");
  const bookings = getData("booking__form");
  const units = getData("projects__unit");
  const outstandingRows = computeOutstandingRows();

  return firms.map(firm=>{
    const firmUnitIds = new Set(units.filter(u=>u.projectRef===firm.id).map(u=>u.id));
    const firmBookings = bookings.filter(b=>b.projectRef===firm.id || firmUnitIds.has(b.unitRef));
    const firmBookingIds = new Set(firmBookings.map(b=>b.id));
    const totalCollected = receipts.filter(r=>firmBookingIds.has(r.bookingRef)).reduce((s,r)=>s+(Number(r.amount)||0),0);
    const totalOutstanding = outstandingRows.filter(r=>firmBookingIds.has(r.id)).reduce((s,r)=>s+Math.max(0,r.outstanding),0);
    return { name: firm.projectName || "(untitled)", totalCollected, totalOutstanding };
  }).filter(r=>r.totalCollected>0 || r.totalOutstanding>0);
}

function renderSummaryTable(rows, columns){
  if(!rows.length) return emptyState("📊","No data yet","Add records in the related module to see this summary");
  return `<div class="table-scroll"><table class="data-table">
    <thead><tr>${columns.map(c=>`<th>${esc(c.h)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(r=>`<tr>${columns.map(c=>`<td>${esc(c.get(r))}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}

function computeProjectDashboardRows(){
  const firms = getData("projects__master");
  const units = getData("projects__unit");
  const bookings = getData("booking__form");
  const receipts = getData("payments__receipts");
  const actuals = getData("budget__actual");
  const totalSaleMap = computeTotalSaleByFirmId();

  return firms.map(firm=>{
    const firmUnitIds = new Set(units.filter(u=>u.projectRef===firm.id).map(u=>u.id));
    const firmBookings = bookings.filter(b=>b.projectRef===firm.id || firmUnitIds.has(b.unitRef));
    const firmBookingIds = new Set(firmBookings.map(b=>b.id));

    const totalSales = totalSaleMap[firm.id] || 0;
    const totalCollected = receipts.filter(r=>firmBookingIds.has(r.bookingRef)).reduce((s,r)=>s+(Number(r.amount)||0),0);
    const totalExpenses = actuals.filter(a=>a.projectRef===firm.id).reduce((s,a)=>s+(Number(a.actualAmount)||0),0);
    const grossProfit = totalSales - totalExpenses;
    const netCashProfit = totalCollected - totalExpenses;

    return {
      name: firm.projectName || "(untitled)",
      totalSales, totalCollected, totalExpenses, grossProfit, netCashProfit,
    };
  }).filter(r=>r.totalSales>0 || r.totalCollected>0 || r.totalExpenses>0);
}

function computeSalesBudgetRows(){
  const firms = getData("projects__master");
  const targets = getData("budget__salestarget");
  const totalSaleMap = computeTotalSaleByFirmId();

  return firms.map(firm=>{
    const estimatedSales = targets
      .filter(t=>t.projectRef === firm.id)
      .reduce((s,t)=>s+(Number(t.estimatedSales)||0), 0);
    const actualSales = totalSaleMap[firm.id] || 0;
    return {
      name: firm.projectName || "(untitled)",
      estimatedSales, actualSales,
      variance: actualSales - estimatedSales,
      pctAchieved: estimatedSales ? Math.round((actualSales/estimatedSales)*100) : null,
    };
  }).filter(r=>r.estimatedSales > 0 || r.actualSales > 0);
}

function computeBudgetSummaryRows(){
  const firms = getData("projects__master");
  const estimates = getData("budget__estimate");
  const actuals = getData("budget__actual");
  const targets = getData("budget__salestarget");
  const bookings = getData("booking__form");

  return firms.map(firm=>{
    const estCost = estimates.filter(e=>e.projectRef===firm.id).reduce((s,e)=>s+(Number(e.estimatedAmount)||0),0);
    const actCost = actuals.filter(a=>a.projectRef===firm.id).reduce((s,a)=>s+(Number(a.actualAmount)||0),0);
    const estSales = targets.filter(t=>t.projectRef===firm.id).reduce((s,t)=>s+(Number(t.estimatedSales)||0),0);
    const actSales = bookings.filter(b=>b.projectRef===firm.id).reduce((s,b)=>s+(Number(b.bookingAmount)||0),0);
    return {
      name: firm.projectName || "(untitled)",
      estCost, actCost, estSales, actSales,
      estProfit: estSales - estCost,
      actProfit: actSales - actCost,
    };
  }).filter(r=> r.estCost>0 || r.actCost>0 || r.estSales>0 || r.actSales>0);
}

function renderComputedSection(mod, sec){
  const main = document.getElementById("mainContent");
  let html = renderSubtabs(mod, sec.id);

  if(sec.computedType === "fundSummary"){
    const rows = computeFundSummaryByFirm();
    const main = document.getElementById("mainContent");
    let html = renderSubtabs(mod, sec.id);
    html += `<div class="card">
      <div class="card-head"><div>
        <h3>Sale, Capital &amp; Loan Summary</h3>
        <p class="hint">A combined, firm-wise view of every money-in source — Total Sale (Sold units' Total Consideration PLUS any Other Sale Amount entries), Net Capital (Withdrawals are subtracted, not added), and Loan (Taken minus Repaid). Nothing to enter here; mark a unit "Sold" or add Capital/Loan entries and it all totals automatically.</p>
      </div></div>
      <div class="table-toolbar">
        <span class="table-count">${rows.length} firm${rows.length===1?"":"s"}</span>
        <button class="btn btn-outline-gold btn-sm" id="fundsummary-export" type="button" style="margin-left:auto;">Export CSV</button>
      </div>
      <div class="table-scroll"><table class="data-table">
        <thead><tr><th>Firm</th><th>Total Sale</th><th>Net Capital</th><th>Loan Taken</th><th>Loan Repaid</th><th>Loan Outstanding</th><th>Grand Total</th></tr></thead>
        <tbody>
          ${rows.length ? rows.map(r=>`<tr>
            <td>${esc(r.name)}</td>
            <td>${fmtMoney(r.totalSale)}</td>
            <td>${fmtMoney(r.totalCapital)}</td>
            <td>${fmtMoney(r.loanTaken)}</td>
            <td>${fmtMoney(r.loanRepaid)}</td>
            <td>${fmtMoney(r.loanOutstanding)}</td>
            <td><strong>${fmtMoney(r.grandTotal)}</strong></td>
          </tr>`).join("") : `<tr class="table-empty-row"><td colspan="7">No data yet. Add entries under Other Sale Amount, Capital Amount, or Loan Amount — or mark units "Sold" — to see the combined summary here.</td></tr>`}
        </tbody>
      </table></div>
    </div>`;
    main.innerHTML = html;
    bindSubtabs(main);
    const expBtn = document.getElementById("fundsummary-export");
    if(expBtn){
      expBtn.addEventListener("click", ()=>{
        if(!rows.length){ toast("No data to export yet","error"); return; }
        downloadCSV("sale_capital_loan_summary.csv",
          ["Firm","Total Sale","Net Capital","Loan Taken","Loan Repaid","Loan Outstanding","Grand Total"],
          rows.map(r=>[r.name, r.totalSale, r.totalCapital, r.loanTaken, r.loanRepaid, r.loanOutstanding, r.grandTotal]));
      });
    }
    return;
  }

  if(sec.computedType === "profitLoss"){
    const rows = computeProfitLossByFirm();
    const main = document.getElementById("mainContent");
    let html = renderSubtabs(mod, sec.id);
    html += `<div class="card">
      <div class="card-head"><div>
        <h3>Profit &amp; Loss</h3>
        <p class="hint">Automatically calculated per firm — Income is Total Sale (Sold units + Other Sale). Expense combines Actual Cost Tracking, Contractor Bills &amp; Work Orders, and Purchase Orders. Nothing to enter here.</p>
      </div></div>
      <div class="table-toolbar">
        <span class="table-count">${rows.length} firm${rows.length===1?"":"s"}</span>
        <button class="btn btn-outline-gold btn-sm" id="pnl-export" type="button" style="margin-left:auto;">Export CSV</button>
      </div>
      <div class="table-scroll"><table class="data-table">
        <thead><tr><th>Firm</th><th>Income (Sale)</th><th>Expense</th><th>Net Profit / Loss</th></tr></thead>
        <tbody>
          ${rows.length ? rows.map(r=>`<tr>
            <td>${esc(r.name)}</td>
            <td>${fmtMoney(r.income)}</td>
            <td>${fmtMoney(r.expense)}</td>
            <td><span class="badge ${r.netProfit>=0?'badge-success':'badge-danger'}">${fmtMoney(r.netProfit)}</span></td>
          </tr>`).join("") : `<tr class="table-empty-row"><td colspan="4">No data yet. Add Sales, Actual Costs, Contractor Bills, or Purchase Orders to see Profit &amp; Loss here.</td></tr>`}
        </tbody>
      </table></div>
    </div>`;
    main.innerHTML = html;
    bindSubtabs(main);
    const expBtn = document.getElementById("pnl-export");
    if(expBtn){
      expBtn.addEventListener("click", ()=>{
        if(!rows.length){ toast("No data to export yet","error"); return; }
        downloadCSV("profit_and_loss.csv", ["Firm","Income","Expense","Net Profit"], rows.map(r=>[r.name, r.income, r.expense, r.netProfit]));
      });
    }
    return;
  }

  if(sec.computedType === "balanceSheet"){
    const rows = computeBalanceSheetByFirm();
    const main = document.getElementById("mainContent");
    let html = renderSubtabs(mod, sec.id);
    html += `<div class="card">
      <div class="card-head"><div>
        <h3>Balance Sheet</h3>
        <p class="hint">Automatically calculated per firm from real entries — Assets = Cash Collected + Receivables Due + Unsold Inventory Value. Liabilities = Outstanding Loan + Contractor/Vendor Dues. Equity = Net Capital + Retained Profit. Nothing to enter here.</p>
      </div></div>
      <div class="table-toolbar">
        <span class="table-count">${rows.length} firm${rows.length===1?"":"s"}</span>
        <button class="btn btn-outline-gold btn-sm" id="bs-export" type="button" style="margin-left:auto;">Export CSV</button>
      </div>
      <div class="table-scroll"><table class="data-table">
        <thead><tr><th>Firm</th><th>Total Assets</th><th>Total Liabilities</th><th>Owner's Equity</th></tr></thead>
        <tbody>
          ${rows.length ? rows.map(r=>`<tr>
            <td>${esc(r.name)}</td>
            <td>${fmtMoney(r.assets)}</td>
            <td>${fmtMoney(r.liabilities)}</td>
            <td><strong>${fmtMoney(r.equity)}</strong></td>
          </tr>`).join("") : `<tr class="table-empty-row"><td colspan="4">No data yet. Add Receipts, Loans, Capital, or Unit Sold status to see the Balance Sheet here.</td></tr>`}
        </tbody>
      </table></div>
    </div>`;
    main.innerHTML = html;
    bindSubtabs(main);
    const expBtn = document.getElementById("bs-export");
    if(expBtn){
      expBtn.addEventListener("click", ()=>{
        if(!rows.length){ toast("No data to export yet","error"); return; }
        downloadCSV("balance_sheet.csv", ["Firm","Total Assets","Total Liabilities","Owner's Equity"], rows.map(r=>[r.name, r.assets, r.liabilities, r.equity]));
      });
    }
    return;
  }

  if(sec.computedType === "contractorPayments"){
    renderPaymentSummaryView(mod, sec, computeContractorPaymentRows, "Contractor",
      "Automatically totals every Contractor Bill, every Work Order amount, and every dated entry under Contractor Payments, by contractor — Total Billed (bills + work orders), Total Paid (across all payment dates), and the remaining Balance.",
      "contractor_payments.csv");
    return;
  }
  if(sec.computedType === "materialPayments"){
    renderPaymentSummaryView(mod, sec, computeMaterialPaymentRows, "Vendor",
      "Automatically totals every Purchase Order and every dated entry under Material Payments, by vendor — Total Billed, Total Paid (across all payment dates), and the remaining Balance.",
      "material_payments.csv");
    return;
  }

  if(sec.computedType === "flatInventory"){
    renderInventoryComputedView(mod, sec, computeFlatInventoryRows, [
      {h:"Unit No.", get:r=>r.unitNo}, {h:"Type", get:r=>r.unitType},
      {h:"Firm", get:r=>r.firm}, {h:"Project", get:r=>r.project}, {h:"Floor", get:r=>r.floor},
      {h:"Area (sq.ft)", get:r=>r.area}, {h:"Total Consideration", get:r=>r.totalConsideration, money:true},
      {h:"Status", get:r=>r.status, badge:true},
    ], "Automatically synced from Projects Management → Unit Master — residential/office units only. No manual entry needed here.", "flat_inventory.csv");
    return;
  }
  if(sec.computedType === "shopInventory"){
    renderInventoryComputedView(mod, sec, computeShopInventoryRows, [
      {h:"Unit No.", get:r=>r.unitNo}, {h:"Firm", get:r=>r.firm}, {h:"Project", get:r=>r.project}, {h:"Floor", get:r=>r.floor},
      {h:"Area (sq.ft)", get:r=>r.area}, {h:"Total Consideration", get:r=>r.totalConsideration, money:true},
      {h:"Status", get:r=>r.status, badge:true},
    ], "Automatically synced from Projects Management → Unit Master — units marked as 'Shop' only. No manual entry needed here.", "shop_inventory.csv");
    return;
  }
  if(sec.computedType === "parkingInventory"){
    renderInventoryComputedView(mod, sec, computeParkingInventoryRows, [
      {h:"Unit No.", get:r=>r.unitNo}, {h:"Firm", get:r=>r.firm}, {h:"Project", get:r=>r.project},
      {h:"Status", get:r=>r.status, badge:true},
    ], "Automatically synced from Projects Management → Unit Master — units marked as 'Parking' only. No manual entry needed here.", "parking_inventory.csv");
    return;
  }
  if(sec.computedType === "availabilityStatus"){
    renderInventoryComputedView(mod, sec, computeAvailabilityStatusRows, [
      {h:"Unit No.", get:r=>r.unitNo}, {h:"Type", get:r=>r.unitType}, {h:"Firm", get:r=>r.firm}, {h:"Project", get:r=>r.project},
      {h:"Status", get:r=>r.status, badge:true},
    ], "A live status view of every unit — Available, Booked, Sold or Blocked — pulled directly from Unit Master. Update a unit's status there and it updates here automatically.", "availability_status.csv");
    return;
  }
  if(sec.computedType === "unitBookingStatus"){
    renderInventoryComputedView(mod, sec, computeUnitBookingStatusRows, [
      {h:"Unit No.", get:r=>r.unitNo}, {h:"Type", get:r=>r.unitType}, {h:"Firm", get:r=>r.firm},
      {h:"Status", get:r=>r.status, badge:true}, {h:"Customer", get:r=>r.customer}, {h:"Booking Date", get:r=>r.bookingDate, date:true},
    ], "Shows which customer (if any) has booked each unit, pulled live from Booking Management. No manual entry needed here.", "unit_booking_status.csv");
    return;
  }

  if(sec.computedType === "projectDashboard"){
    const rows = computeProjectDashboardRows();
    html += `
      <div class="card">
        <div class="card-head">
          <div>
            <h3>Project Dashboard</h3>
            <p class="hint">A firm-wise snapshot combining Sales, Collections, and Expenses — Total Sales is the sum of Total Consideration for every unit marked "Sold" in Unit Master, Total Collected is the live sum of Receipts, and Total Expenses comes from Actual Cost Tracking. Gross Profit and Net Cash Profit are calculated automatically.</p>
          </div>
        </div>
        ${rows.length ? rows.map(r=>`
          <div class="section-block">
            <h4 style="font-size:14px;margin-bottom:10px;">${esc(r.name)}</h4>
            <div class="kpi-grid" style="margin-bottom:8px;">
              ${kpiCard("💰","Total Sales (All Time)", fmtMoney(r.totalSales), "Sum of all bookings", "var(--success-bg)","var(--success)")}
              ${kpiCard("🧾","Total Collected (All Time)", fmtMoney(r.totalCollected), "Sum of all receipts", "var(--info-bg)","var(--info)")}
              ${kpiCard("🏗️","Total Expenses (All Time)", fmtMoney(r.totalExpenses), "Sum of actual cost entries", "var(--warning-bg)","var(--warning)")}
              ${kpiCard("📈","Gross Profit", fmtMoney(r.grossProfit), "Total Sales − Total Expenses", r.grossProfit>=0?"var(--success-bg)":"var(--danger-bg)", r.grossProfit>=0?"var(--success)":"var(--danger)")}
              ${kpiCard("💵","Net Cash Profit", fmtMoney(r.netCashProfit), "Total Collected − Total Expenses", r.netCashProfit>=0?"var(--success-bg)":"var(--danger-bg)", r.netCashProfit>=0?"var(--success)":"var(--danger)")}
            </div>
          </div>
        `).join("<hr style='border:none;border-top:1px solid var(--border);margin:18px 0;'>") : emptyState("📊","No data yet","Add Firms, Units, Bookings, Receipts and Actual Cost entries to see the Project Dashboard here")}
      </div>`;
    main.innerHTML = html;
    bindSubtabs(main);
    return;
  }

  if(sec.computedType === "salesBudget"){
    html += `
      <div class="card">
        <div class="card-head"><div>
          <h3>Sales Budget vs Actual</h3>
          <p class="hint">Estimated Sales comes from Sales Target / Estimate; Actual Sales is the live total of Total Consideration for every unit marked "Sold" in Unit Master, for that firm.</p>
        </div></div>
        <div class="table-scroll"><table class="data-table">
          <thead><tr><th>Firm</th><th>Estimated Sales</th><th>Actual Sales</th><th>Variance</th><th>% Achieved</th></tr></thead>
          <tbody id="salesbudget-tbody"></tbody>
        </table></div>
      </div>`;
    main.innerHTML = html;
    bindSubtabs(main);
    const rows = computeSalesBudgetRows();
    const tbody = document.getElementById("salesbudget-tbody");
    tbody.innerHTML = rows.length ? rows.map(r=>`
      <tr>
        <td>${esc(r.name)}</td>
        <td>${fmtMoney(r.estimatedSales)}</td>
        <td>${fmtMoney(r.actualSales)}</td>
        <td><span class="badge ${r.variance>=0?'badge-success':'badge-danger'}">${fmtMoney(Math.abs(r.variance))} ${r.variance>=0?'above':'below'}</span></td>
        <td>${r.pctAchieved===null?"—":r.pctAchieved+"%"}</td>
      </tr>`).join("")
      : `<tr class="table-empty-row"><td colspan="5">No data yet. Add a Sales Target for a firm, and bookings, to see this comparison.</td></tr>`;
    return;
  }

  if(sec.computedType === "budgetSummary"){
    html += `
      <div class="card">
        <div class="card-head"><div>
          <h3>Budget vs Actual Summary</h3>
          <p class="hint">A single, firm-wise snapshot combining Cost (Estimate vs Actual) and Sales (Target vs Booked), so overall project profitability is easy to see at a glance.</p>
        </div></div>
        <div class="table-scroll"><table class="data-table">
          <thead><tr>
            <th>Firm</th><th>Est. Cost</th><th>Actual Cost</th><th>Est. Sales</th><th>Actual Sales</th><th>Est. Profit</th><th>Actual Profit</th>
          </tr></thead>
          <tbody id="budgetsummary-tbody"></tbody>
        </table></div>
      </div>`;
    main.innerHTML = html;
    bindSubtabs(main);
    const rows = computeBudgetSummaryRows();
    const tbody = document.getElementById("budgetsummary-tbody");
    tbody.innerHTML = rows.length ? rows.map(r=>`
      <tr>
        <td>${esc(r.name)}</td>
        <td>${fmtMoney(r.estCost)}</td>
        <td>${fmtMoney(r.actCost)}</td>
        <td>${fmtMoney(r.estSales)}</td>
        <td>${fmtMoney(r.actSales)}</td>
        <td><span class="badge ${r.estProfit>=0?'badge-success':'badge-danger'}">${fmtMoney(r.estProfit)}</span></td>
        <td><span class="badge ${r.actProfit>=0?'badge-success':'badge-danger'}">${fmtMoney(r.actProfit)}</span></td>
      </tr>`).join("")
      : `<tr class="table-empty-row"><td colspan="7">No data yet. Add entries under Project Budget Estimate, Actual Cost Tracking, and Sales Target to see this summary.</td></tr>`;
    return;
  }

  if(sec.computedType === "outstanding"){
    html += `
      <div class="card">
        <div class="card-head">
          <div>
            <h3>Outstanding Amount</h3>
            <p class="hint">Automatically calculated for every booking — Total Due comes from the Unit's Total Consideration (or the booking amount if no unit rate is set), and Total Paid is the live sum of all Receipts against that booking. Nothing here needs manual entry.</p>
          </div>
        </div>
        <div class="table-toolbar">
          <input type="text" id="outstanding-search" placeholder="Search by customer or unit..." />
          <button class="btn btn-outline-gold btn-sm" id="outstanding-export" type="button">Export CSV</button>
          <span class="table-count" id="outstanding-count"></span>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr>
              <th>Customer</th><th>Unit</th><th>Booking Date</th>
              <th>Total Due</th><th>Total Paid</th><th>Outstanding</th><th>Status</th>
            </tr></thead>
            <tbody id="outstanding-tbody"></tbody>
          </table>
        </div>
      </div>`;
    main.innerHTML = html;
    bindSubtabs(main);

    function draw(term){
      const rows = computeOutstandingRows().filter(r=>{
        if(!term) return true;
        const t = term.toLowerCase();
        return r.customer.toLowerCase().includes(t) || r.unit.toLowerCase().includes(t);
      });
      document.getElementById("outstanding-count").textContent = `${rows.length} booking${rows.length===1?"":"s"}`;
      const tbody = document.getElementById("outstanding-tbody");
      if(!rows.length){
        tbody.innerHTML = `<tr class="table-empty-row"><td colspan="7">No bookings yet. Once bookings and receipts are added, outstanding amounts will calculate automatically here.</td></tr>`;
        return;
      }
      tbody.innerHTML = rows.map(r=>{
        const statusBadge = r.outstanding <= 0
          ? `<span class="badge badge-success">Cleared</span>`
          : `<span class="badge badge-warning">Outstanding</span>`;
        return `<tr>
          <td>${esc(r.customer)}</td>
          <td>${esc(r.unit)}</td>
          <td>${r.bookingDate ? fmtDate(r.bookingDate) : "—"}</td>
          <td>${fmtMoney(r.totalDue)}</td>
          <td>${fmtMoney(r.totalPaid)}</td>
          <td><strong>${fmtMoney(r.outstanding)}</strong></td>
          <td>${statusBadge}</td>
        </tr>`;
      }).join("");
    }
    document.getElementById("outstanding-search").addEventListener("input", (e)=>draw(e.target.value));
    document.getElementById("outstanding-export").addEventListener("click", ()=>{
      const rows = computeOutstandingRows();
      if(!rows.length){ toast("No data to export yet","error"); return; }
      downloadCSV("outstanding_amounts.csv",
        ["Customer","Unit","Booking Date","Total Due","Total Paid","Outstanding"],
        rows.map(r=>[r.customer, r.unit, r.bookingDate?fmtDate(r.bookingDate):"", r.totalDue, r.totalPaid, r.outstanding])
      );
    });
    draw("");
  }
}

/* ============================== PDF DOCUMENT GENERATION ====================
   Client-side PDF generation using jsPDF (loaded via CDN in index.html).
   Produces a printable/downloadable, logo-branded document for Booking
   Forms, Allotment Letters, and Payment Receipts — each with space at the
   bottom for a wet-ink or digital signature before handing to the client.
   ========================================================================== */

let __logoDataURLCache = null;
async function getLogoDataURL(){
  if(__logoDataURLCache) return __logoDataURLCache;
  try{
    const resp = await fetch("full-logo.png");
    const blob = await resp.blob();
    __logoDataURLCache = await new Promise((resolve, reject)=>{
      const reader = new FileReader();
      reader.onload = ()=>resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    return __logoDataURLCache;
  } catch(e){
    return null;
  }
}

function ref(key, labels){ return {ref:key, refLabel:labels}; }

function pdfLetterhead(doc, title){
  const company = (typeof appSettings !== "undefined" && appSettings.company) ? appSettings.company : {};
  doc.setFillColor(15,39,67);
  doc.rect(0,0,210,30,"F");
  doc.setTextColor(255,255,255);
  doc.setFont("helvetica","bold");
  doc.setFontSize(16);
  doc.text((company.name || "MUNDKAR REALTY").toUpperCase(), 14, 14);
  doc.setFont("helvetica","normal");
  doc.setFontSize(8.5);
  const contactLine = [company.address, company.phone, company.email].filter(Boolean).join("   |   ");
  if(contactLine){
    doc.text(contactLine, 14, 20, {maxWidth: 140});
  }
  if(company.gstin){
    doc.text(`GSTIN: ${company.gstin}`, 14, 25);
  }
  doc.setDrawColor(201,162,39);
  doc.setLineWidth(1);
  doc.line(0,30,210,30);
  doc.setTextColor(15,39,67);
  doc.setFont("helvetica","bold");
  doc.setFontSize(14);
  doc.text(title, 14, 42);
  doc.setDrawColor(226,231,238);
  doc.setLineWidth(0.3);
  doc.line(14,46,196,46);
}

function pdfSignatureBlock(doc, y, leftLabel, rightLabel){
  doc.setDrawColor(150,150,150);
  doc.setLineWidth(0.2);
  doc.line(14, y, 80, y);
  doc.line(130, y, 196, y);
  doc.setFont("helvetica","normal");
  doc.setFontSize(9);
  doc.setTextColor(90,100,115);
  doc.text(leftLabel, 14, y+5);
  doc.text(rightLabel, 130, y+5);
}

function pdfKeyValueRow(doc, x, y, label, value, colWidth){
  doc.setFont("helvetica","bold");
  doc.setFontSize(9.5);
  doc.setTextColor(91,106,128);
  doc.text(label, x, y);
  doc.setFont("helvetica","normal");
  doc.setTextColor(20,30,45);
  doc.text(String(value||"—"), x, y+5.5, {maxWidth: colWidth||85});
}

// Draws a titled, bordered box (e.g. "Client Details", "Payment Details") with
// clean label/value rows inside — used to give every document a consistent,
// proper letter-format look. Returns the Y position right after the box.
function pdfSectionBox(doc, x, y, width, title, rows){
  const rowHeight = 7;
  const headerHeight = 8;
  const boxHeight = headerHeight + rows.length*rowHeight + 5;

  doc.setFillColor(247,236,201);
  doc.setDrawColor(226,231,238);
  doc.setLineWidth(0.3);
  doc.rect(x, y, width, headerHeight, "FD");
  doc.setFont("helvetica","bold"); doc.setFontSize(9.5); doc.setTextColor(15,39,67);
  doc.text(title.toUpperCase(), x+4, y+5.5);

  doc.setDrawColor(226,231,238);
  doc.rect(x, y+headerHeight, width, boxHeight-headerHeight, "S");

  let ry = y + headerHeight + 6.5;
  rows.forEach(([label,value])=>{
    doc.setFont("helvetica","bold"); doc.setFontSize(9); doc.setTextColor(91,106,128);
    doc.text(label, x+4, ry);
    doc.setFont("helvetica","normal"); doc.setFontSize(9.5); doc.setTextColor(20,30,45);
    doc.text(String(value===undefined||value===null||value==="" ? "—" : value), x+56, ry, {maxWidth: width-60});
    ry += rowHeight;
  });

  return y + boxHeight;
}

async function generateRecordPDF(kind, rec){
  if(typeof window.jspdf === "undefined"){
    toast("PDF library did not load — check your internet connection and try again.", "error");
    return;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit:"mm", format:"a4" });
  const logo = await getLogoDataURL();

  if(kind === "booking") drawBookingFormPDF(doc, rec, logo);
  else if(kind === "allotment") drawAllotmentLetterPDF(doc, rec, logo);
  else if(kind === "receipt") drawReceiptPDF(doc, rec, logo);
  else { toast("Unknown document type","error"); return; }

  const fname = `${kind}-${(rec.id||"").slice(-6)}.pdf`;
  doc.save(fname);
  toast("PDF downloaded");
}

function placeLogoTopRight(doc, logo){
  if(!logo) return;
  try{ doc.addImage(logo, "PNG", 168, 4, 30, 20); } catch(e){ /* ignore bad image */ }
}

// Resolves a Booking record into its Client / Property / Firm details, for
// documents (like Receipts) that only store a bookingRef directly.
function resolveBookingContext(bookingId){
  const bookings = getData("booking__form");
  const b = bookings.find(x=>x.id===bookingId);
  if(!b) return { customer:"—", unit:"—", project:"—", booking:b };
  return {
    customer: resolveRefLabel(ref("customers__master", ["customerName","phone"]), b.customerRef),
    unit: resolveRefLabel(ref("projects__unit", ["unitNo","unitType"]), b.unitRef),
    project: resolveRefLabel(ref("projects__master", ["projectName"]), b.projectRef),
    booking: b,
  };
}

function drawBookingFormPDF(doc, rec, logo){
  pdfLetterhead(doc, "BOOKING FORM");
  placeLogoTopRight(doc, logo);

  const customer = resolveRefLabel(ref("customers__master", ["customerName","phone"]), rec.customerRef);
  const project = resolveRefLabel(ref("projects__master", ["projectName"]), rec.projectRef);
  const unit = resolveRefLabel(ref("projects__unit", ["unitNo","unitType"]), rec.unitRef);

  let y = 54;
  y = pdfSectionBox(doc, 14, y, 182, "Client Details", [
    ["Client Name", customer],
    ["Booking ID", (rec.id||"").slice(-8).toUpperCase()],
  ]);
  y += 8;
  y = pdfSectionBox(doc, 14, y, 182, "Property Details", [
    ["Firm", project],
    ["Unit", unit],
  ]);
  y += 8;
  y = pdfSectionBox(doc, 14, y, 182, "Booking & Payment Details", [
    ["Booking Date", fmtDate(rec.bookingDate)],
    ["Booking Amount", fmtMoney(rec.bookingAmount)],
    ["Payment Mode / Plan", rec.paymentPlan],
    ["Sales Executive", rec.salesExecutive],
  ]);

  y += 12;
  doc.setFont("helvetica","italic"); doc.setFontSize(9); doc.setTextColor(120,130,145);
  const declText = "This booking form confirms the applicant's intent to book the above unit, subject to the terms of the Agreement for Sale and applicable RERA regulations.";
  const declLines = doc.splitTextToSize(declText, 182);
  doc.text(declLines, 14, y);
  y += declLines.length*5 + 6;

  pdfSignatureBlock(doc, Math.min(y+22, 275), "Applicant / Customer Signature", "Authorized Signatory");
}

function drawAllotmentLetterPDF(doc, rec, logo){
  pdfLetterhead(doc, "ALLOTMENT LETTER");
  placeLogoTopRight(doc, logo);

  const customer = resolveRefLabel(ref("customers__master", ["customerName","phone"]), rec.customerRef);
  const unit = resolveRefLabel(ref("projects__unit", ["unitNo","unitType"]), rec.unitRef);
  const booking = resolveRefLabel(ref("booking__form", ["bookingDate","bookingAmount"]), rec.bookingRef);

  let y = 54;
  doc.setFont("helvetica","normal"); doc.setFontSize(10); doc.setTextColor(20,30,45);
  doc.text(`Date: ${fmtDate(rec.letterDate)}`, 14, y);
  y += 9;
  doc.text("To,", 14, y); y += 6;
  doc.setFont("helvetica","bold"); doc.text(customer, 14, y); y += 10;

  doc.setFont("helvetica","normal");
  doc.text("Dear Sir/Madam,", 14, y); y += 8;
  const introText = `We are pleased to confirm the allotment of the unit detailed below to you, against Booking Reference "${booking}". This letter serves as formal confirmation of your allotment pending execution of the Agreement for Sale.`;
  const introLines = doc.splitTextToSize(introText, 182);
  doc.text(introLines, 14, y);
  y += introLines.length*5.5 + 8;

  y = pdfSectionBox(doc, 14, y, 182, "Client Details", [
    ["Client Name", customer],
  ]);
  y += 8;
  y = pdfSectionBox(doc, 14, y, 182, "Property Details", [
    ["Allotted Unit", unit],
    ["Allotment / Consideration Amount", fmtMoney(rec.allotmentAmount)],
  ]);
  y += 10;

  if(rec.terms){
    doc.setFont("helvetica","bold"); doc.setFontSize(9.5); doc.setTextColor(91,106,128);
    doc.text("Terms & Conditions", 14, y); y += 6;
    doc.setFont("helvetica","normal"); doc.setTextColor(20,30,45); doc.setFontSize(9.5);
    const termLines = doc.splitTextToSize(String(rec.terms), 182);
    doc.text(termLines, 14, y);
    y += termLines.length*5 + 8;
  }

  y += 4;
  doc.setFont("helvetica","normal"); doc.setFontSize(9.5); doc.setTextColor(20,30,45);
  doc.text("Please sign and return a copy of this letter as a token of your acceptance.", 14, y);

  pdfSignatureBlock(doc, Math.min(y+26, 275), "Customer Acceptance Signature", "Authorized Signatory");
}

function drawReceiptPDF(doc, rec, logo){
  pdfLetterhead(doc, "PAYMENT RECEIPT / VOUCHER");
  placeLogoTopRight(doc, logo);

  const ctx = resolveBookingContext(rec.bookingRef);

  let y = 54;
  y = pdfSectionBox(doc, 14, y, 182, "Client Details", [
    ["Client Name", ctx.customer],
  ]);
  y += 8;
  y = pdfSectionBox(doc, 14, y, 182, "Property Details", [
    ["Firm", ctx.project],
    ["Unit", ctx.unit],
  ]);
  y += 8;
  y = pdfSectionBox(doc, 14, y, 182, "Payment Details", [
    ["Receipt No.", rec.receiptNo],
    ["Date", fmtDate(rec.date)],
    ["Payment Mode", rec.mode],
    ["Received By", rec.receivedBy],
  ]);

  y += 10;
  doc.setFillColor(247,236,201);
  doc.setDrawColor(201,162,39);
  doc.rect(14, y-6, 182, 16, "FD");
  doc.setFont("helvetica","bold"); doc.setFontSize(12); doc.setTextColor(15,39,67);
  doc.text(`Amount Received: ${fmtMoney(rec.amount)}`, 18, y+3);
  y += 26;

  doc.setFont("helvetica","italic"); doc.setFontSize(9); doc.setTextColor(120,130,145);
  doc.text("This is a system-generated receipt/voucher acknowledging the payment described above.", 14, y);

  pdfSignatureBlock(doc, Math.min(y+22, 275), "Customer Signature", "Authorized Signatory");
}

/* ============================== DASHBOARD =================================== */

const DASHBOARD_FULL_ROLES = ["Chairman / Owner","Director","Admin"];
const DASHBOARD_ROLE_WIDGETS = {
  "Project Manager": { kpis:["inventory","construction","leads"], sections:["inventoryByFirm","leadsChart","recentBookings","bookingSummary","siteSummary"] },
  "Sales Manager":   { kpis:["leads","revenue","inventory"], sections:["leadsChart","recentBookings","inventoryDonut","bookingSummary"] },
  "Sales Executive": { kpis:["leads","revenue"], sections:["leadsChart","recentBookings","bookingSummary"] },
  "Accountant":      { kpis:["revenue","collections","pending"], sections:["recentReceipts","accountsSummary","projectDashboard"] },
  "Site Engineer":   { kpis:["construction"], sections:["recentDPR","siteSummary"] },
  "Purchase Manager":{ kpis:[], sections:["recentPOs"] },
  "HR Manager":      { kpis:["employees"], sections:["recentAttendance"] },
  "Customer":        { kpis:["pending"], sections:["recentReceipts"] },
};
function getDashboardWidgetsForRole(role){
  if(!role || DASHBOARD_FULL_ROLES.includes(role)) return null; // null = show everything
  return DASHBOARD_ROLE_WIDGETS[role] || null; // unmapped roles also get the full view
}

function renderDashboard(){
  const main = document.getElementById("mainContent");
  const role = currentProfile ? currentProfile.role : null;
  const widgets = getDashboardWidgetsForRole(role);
  const showKpi = (id)=> !widgets || widgets.kpis.includes(id);
  const showSection = (id)=> !widgets || widgets.sections.includes(id);

  const leads = getData("leads__newlead");
  const conversions = getData("leads__conversion");
  const bookings = getData("booking__form");
  const receipts = getData("payments__receipts");
  const units = getData("projects__unit");
  const firms = getData("projects__master");
  const progress = getData("construction__progress");
  const dprEntries = getData("construction__dpr");
  const purchaseOrders = getData("procurement__po");
  const employees = getData("hr__employee");
  const leaveRequests = getData("hr__leave");

  const outstandingRows = computeOutstandingRows();
  const overdueRows = outstandingRows.filter(r=>r.outstanding > 0);
  const totalOutstanding = overdueRows.reduce((s,r)=>s+r.outstanding, 0);

  const totalBookingValue = bookings.reduce((s,b)=>s+(Number(b.bookingAmount)||0),0);
  const totalCollections = receipts.reduce((s,r)=>s+(Number(r.amount)||0),0);

  const unitStatusCounts = {Available:0, Booked:0, Sold:0, Blocked:0};
  units.forEach(u=>{ if(unitStatusCounts[u.status] !== undefined) unitStatusCounts[u.status]++; });
  const totalUnits = units.length;

  const avgProgress = progress.length
    ? Math.round(progress.reduce((s,p)=>s+(Number(p.percentComplete)||0),0)/progress.length)
    : 0;

  const leadStatusCounts = {};
  STATUS_LEAD.forEach(s=>leadStatusCounts[s]=0);
  leads.forEach(l=>{ if(leadStatusCounts[l.status]!==undefined) leadStatusCounts[l.status]++; });

  const inventoryByFirm = firms.map(firm=>{
    const firmUnits = units.filter(u=>u.projectRef === firm.id);
    const counts = {Available:0, Booked:0, Sold:0, Blocked:0};
    firmUnits.forEach(u=>{ if(counts[u.status]!==undefined) counts[u.status]++; });
    return { name: firm.projectName || "(untitled)", total: firmUnits.length, counts };
  }).filter(f=>f.total > 0);

  const activeEmployees = employees.filter(e=>e.status==="Active").length;

  let kpiHtml = "";
  if(showKpi("revenue")) kpiHtml += kpiCard("💰","Total Revenue (Booked)", fmtMoney(totalBookingValue), bookings.length + " booking" + (bookings.length===1?"":"s") + " recorded", "var(--success-bg)","var(--success)");
  if(showKpi("collections")) kpiHtml += kpiCard("🧾","Total Collections", fmtMoney(totalCollections), receipts.length + " receipt" + (receipts.length===1?"":"s") + " recorded", "var(--info-bg)","var(--info)");
  if(showKpi("pending")) kpiHtml += kpiCard("⏳","Pending Payments", fmtMoney(totalOutstanding), overdueRows.length + " booking" + (overdueRows.length===1?"":"s") + " with dues", "var(--warning-bg)","var(--warning)");
  if(showKpi("inventory")) kpiHtml += kpiCard("🏢","Inventory Status", totalUnits ? (unitStatusCounts.Available + " Available / " + totalUnits + " Total") : "0 Units", totalUnits ? unitStatusCounts.Sold + " sold · " + unitStatusCounts.Booked + " booked" : "Add units under Projects Management", "var(--gold-100)","var(--gold-500)");
  if(showKpi("construction")) kpiHtml += kpiCard("🏗️","Construction Progress", progress.length ? avgProgress+"% Avg" : "No Data", progress.length ? progress.length + " milestone" + (progress.length===1?"":"s") + " tracked" : "Add entries under Construction Management", "var(--info-bg)","var(--info)");
  if(showKpi("leads")) kpiHtml += kpiCard("🎯","Lead Summary", leads.length + " Total Leads", conversions.length + " converted so far", "var(--success-bg)","var(--success)");
  if(showKpi("employees")) kpiHtml += kpiCard("👥","Employees", activeEmployees + " Active", employees.length + " total on record", "var(--info-bg)","var(--info)");

  let topGridHtml = "";
  if(showSection("leadsChart") || showSection("inventoryDonut")){
    topGridHtml += `<div class="dash-grid">`;
    if(showSection("leadsChart")){
      topGridHtml += `<div class="card">
        <div class="card-head"><div><h3>Leads by Status</h3><p class="hint">Distribution of all leads currently in your pipeline</p></div></div>
        ${leads.length ? renderBarChart(leadStatusCounts) : emptyState("🎯","No leads yet","Add your first lead under Lead Management → New Lead")}
      </div>`;
    }
    if(showSection("inventoryDonut")){
      topGridHtml += `<div class="card">
        <div class="card-head"><div><h3>Inventory Breakdown</h3><p class="hint">Unit status across all projects</p></div></div>
        ${totalUnits ? renderDonutLegend(unitStatusCounts) : emptyState("🏢","No units yet","Add units under Projects Management → Unit Master")}
      </div>`;
    }
    topGridHtml += `</div>`;
  }

  let firmChartHtml = "";
  if(showSection("inventoryByFirm")){
    firmChartHtml = `<div class="card mt-20">
      <div class="card-head"><div><h3>Inventory by Firm / Project</h3><p class="hint">How many units are available vs. sold, broken down per firm</p></div></div>
      ${inventoryByFirm.length ? renderInventoryByFirm(inventoryByFirm) : emptyState("🏢","No project-wise inventory yet","Add units under Projects Management → Unit Master, linked to a Firm")}
    </div>`;
  }

  let projectDashboardHtml = "";
  if(showSection("projectDashboard")){
    const pdRows = computeProjectDashboardRows();
    projectDashboardHtml = `<div class="card mt-20">
      <div class="card-head"><div>
        <h3>Project Dashboard</h3>
        <p class="hint">A firm-wise snapshot combining Sales, Collections, and Expenses — Total Sales is the sum of Total Consideration for every unit marked "Sold", Total Collected is the live sum of Receipts, and Total Expenses comes from Actual Cost Tracking. Also available under Budget &amp; Cost Estimate → Project Dashboard.</p>
      </div></div>
      ${pdRows.length ? pdRows.map(r=>`
        <div class="section-block">
          <h4 style="font-size:14px;margin-bottom:10px;">${esc(r.name)}</h4>
          <div class="kpi-grid" style="margin-bottom:8px;">
            ${kpiCard("💰","Total Sales (All Time)", fmtMoney(r.totalSales), "Sum of Sold units' consideration", "var(--success-bg)","var(--success)")}
            ${kpiCard("🧾","Total Collected (All Time)", fmtMoney(r.totalCollected), "Sum of all receipts", "var(--info-bg)","var(--info)")}
            ${kpiCard("🏗️","Total Expenses (All Time)", fmtMoney(r.totalExpenses), "Sum of actual cost entries", "var(--warning-bg)","var(--warning)")}
            ${kpiCard("📈","Gross Profit", fmtMoney(r.grossProfit), "Total Sales − Total Expenses", r.grossProfit>=0?"var(--success-bg)":"var(--danger-bg)", r.grossProfit>=0?"var(--success)":"var(--danger)")}
            ${kpiCard("💵","Net Cash Profit", fmtMoney(r.netCashProfit), "Total Collected − Total Expenses", r.netCashProfit>=0?"var(--success-bg)":"var(--danger-bg)", r.netCashProfit>=0?"var(--success)":"var(--danger)")}
          </div>
        </div>
      `).join("<hr style='border:none;border-top:1px solid var(--border);margin:18px 0;'>") : emptyState("📊","No data yet","Mark units \"Sold\", add Receipts and Actual Cost entries to see the Project Dashboard here")}
    </div>`;
  }

  let deptSummaryHtml = "";
  const deptCards = [];
  if(showSection("bookingSummary")){
    const rows = computeBookingSummaryByFirm();
    deptCards.push(`<div class="card">
      <div class="card-head"><div><h3>Booking Summary</h3><p class="hint">Firm-wise bookings and conversions</p></div></div>
      ${renderSummaryTable(rows, [
        {h:"Firm", get:r=>r.name},
        {h:"Bookings", get:r=>r.count},
        {h:"Total Value", get:r=>fmtMoney(r.totalValue)},
        {h:"Conversions", get:r=>r.conversions},
      ])}
    </div>`);
  }
  if(showSection("siteSummary")){
    const rows = computeSiteSummaryByFirm();
    deptCards.push(`<div class="card">
      <div class="card-head"><div><h3>Site / Construction Summary</h3><p class="hint">Firm-wise construction activity</p></div></div>
      ${renderSummaryTable(rows, [
        {h:"Firm", get:r=>r.name},
        {h:"DPR Entries", get:r=>r.dprCount},
        {h:"Avg Progress", get:r=>r.avgProgress+"%"},
        {h:"Pending Work Orders", get:r=>r.pendingWO},
      ])}
    </div>`);
  }
  if(showSection("accountsSummary")){
    const rows = computeAccountsSummaryByFirm();
    deptCards.push(`<div class="card">
      <div class="card-head"><div><h3>Accounts Summary</h3><p class="hint">Firm-wise collections and outstanding dues</p></div></div>
      ${renderSummaryTable(rows, [
        {h:"Firm", get:r=>r.name},
        {h:"Total Collected", get:r=>fmtMoney(r.totalCollected)},
        {h:"Total Outstanding", get:r=>fmtMoney(r.totalOutstanding)},
      ])}
    </div>`);
  }
  if(deptCards.length){
    deptSummaryHtml = `<div class="dash-grid mt-20">${deptCards.join("")}</div>`;
  }

  let bottomGridHtml = "";
  const bottomCards = [];
  if(showSection("recentBookings")){
    bottomCards.push(`<div class="card">
      <div class="card-head"><div><h3>Recent Bookings</h3><p class="hint">Latest entries from Booking Management</p></div></div>
      ${renderMiniTable(bookings, [
          {h:"Booking Date", get:r=>fmtDate(r.bookingDate)},
          {h:"Amount", get:r=>fmtMoney(r.bookingAmount)},
          {h:"Payment Plan", get:r=>r.paymentPlan||"—"},
        ], "No bookings recorded yet.")}
    </div>`);
  }
  if(showSection("recentReceipts")){
    bottomCards.push(`<div class="card">
      <div class="card-head"><div><h3>Recent Receipts</h3><p class="hint">Latest entries from Payment Management → Receipts</p></div></div>
      ${renderMiniTable(receipts, [
          {h:"Date", get:r=>fmtDate(r.date)},
          {h:"Receipt No.", get:r=>r.receiptNo||"—"},
          {h:"Amount", get:r=>fmtMoney(r.amount)},
        ], "No receipts recorded yet.")}
    </div>`);
  }
  if(showSection("recentDPR")){
    bottomCards.push(`<div class="card">
      <div class="card-head"><div><h3>Recent Site Reports (DPR)</h3><p class="hint">Latest entries from Construction Management → DPR</p></div></div>
      ${renderMiniTable(dprEntries, [
          {h:"Date", get:r=>fmtDate(r.date)},
          {h:"Labour Count", get:r=>r.laborCount||"—"},
          {h:"Weather", get:r=>r.weather||"—"},
        ], "No DPR entries recorded yet.")}
    </div>`);
  }
  if(showSection("recentPOs")){
    bottomCards.push(`<div class="card">
      <div class="card-head"><div><h3>Recent Purchase Orders</h3><p class="hint">Latest entries from Procurement &amp; Materials → Purchase Orders</p></div></div>
      ${renderMiniTable(purchaseOrders, [
          {h:"PO No.", get:r=>r.poNo||"—"},
          {h:"Amount", get:r=>fmtMoney(r.totalAmount)},
          {h:"Status", get:r=>r.status||"—"},
        ], "No purchase orders recorded yet.")}
    </div>`);
  }
  if(showSection("recentAttendance")){
    bottomCards.push(`<div class="card">
      <div class="card-head"><div><h3>Recent Leave Requests</h3><p class="hint">Latest entries from HR &amp; Payroll → Leave Management</p></div></div>
      ${renderMiniTable(leaveRequests, [
          {h:"Leave Type", get:r=>r.leaveType||"—"},
          {h:"From", get:r=>fmtDate(r.fromDate)},
          {h:"Status", get:r=>r.status||"—"},
        ], "No leave requests recorded yet.")}
    </div>`);
  }
  if(bottomCards.length){
    bottomGridHtml = `<div class="dash-grid mt-20">${bottomCards.join("")}</div>`;
  }

  const roleNote = widgets ? `<p class="muted" style="font-size:11.5px;margin-bottom:14px;">Showing a dashboard customized for your role (${esc(role)}). Chairman/Owner, Director and Admin see the full dashboard.</p>` : "";

  main.innerHTML = `${roleNote}<div class="kpi-grid">${kpiHtml}</div>${topGridHtml}${firmChartHtml}${projectDashboardHtml}${deptSummaryHtml}${bottomGridHtml}`;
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

function renderInventoryByFirm(inventoryByFirm){
  const colors = {Available:"var(--success)", Booked:"var(--warning)", Sold:"var(--info)", Blocked:"var(--danger)"};
  const rows = inventoryByFirm.map(f=>{
    const segments = Object.entries(f.counts).map(([k,v])=>{
      if(!v) return "";
      const pct = Math.round((v/f.total)*100);
      return `<div style="flex:${v}; background:${colors[k]}; height:100%;" title="${esc(k)}: ${v} (${pct}%)"></div>`;
    }).join("");
    const legendBits = Object.entries(f.counts).filter(([k,v])=>v>0).map(([k,v])=>
      `<span style="display:inline-flex;align-items:center;gap:5px;margin-right:14px;">
        <span style="width:9px;height:9px;border-radius:2px;background:${colors[k]};display:inline-block;"></span>
        ${esc(k)}: <strong>${v}</strong>
      </span>`
    ).join("");
    return `
      <div style="margin-bottom:16px;">
        <div class="flex-between" style="margin-bottom:6px;">
          <strong style="font-size:13px;">${esc(f.name)}</strong>
          <span class="muted" style="font-size:12px;">${f.total} unit${f.total===1?"":"s"} total</span>
        </div>
        <div style="display:flex; height:14px; border-radius:7px; overflow:hidden; background:var(--surface-2); border:1px solid var(--border);">
          ${segments}
        </div>
        <div style="margin-top:6px; font-size:11.5px;">${legendBits}</div>
      </div>`;
  }).join("");
  return rows;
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

  document.getElementById("viewModalClose").addEventListener("click", closeRecordViewModal);
  document.getElementById("viewModalOverlay").addEventListener("click", (e)=>{
    if(e.target.id === "viewModalOverlay") closeRecordViewModal();
  });
  document.addEventListener("keydown", (e)=>{
    if(e.key === "Escape") closeRecordViewModal();
  });

  document.getElementById("menuToggle").addEventListener("click", ()=>{
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarOverlay").classList.add("show");
  });
  document.getElementById("sidebarClose").addEventListener("click", closeMobileSidebar);

  document.querySelectorAll(".mtab[data-mod]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      navigateTo(btn.dataset.mod, btn.dataset.sec || null);
    });
  });
  const mtabMore = document.getElementById("mtabMore");
  if(mtabMore){
    mtabMore.addEventListener("click", ()=>{
      document.getElementById("sidebar").classList.add("open");
      document.getElementById("sidebarOverlay").classList.add("show");
    });
  }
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
