//  API URL
const API_URL = "https://68b037e33b8db1ae9c03353a.mockapi.io/expense";
let editId = null;     
let allRecords = [];   
// Fetch all expenses
function getExpenses() {
  fetch(API_URL, { method: "GET" })
    .then(response => response.json())
    .then(data => {
      allRecords = data; 
      applyFilter(); 
    })
    .catch(error => console.log("Error fetching data:", error));
}

// Apply filter + Update summary
function applyFilter() {
  var filterValue = document.getElementById("filter").value;
  var filteredRecords = allRecords;

  if (filterValue !== "All") {
    filteredRecords = allRecords.filter(function (rec) {
      return rec.type === filterValue;
    });
  }

  // Update Table
  var recordsTable = document.getElementById("records");
  recordsTable.innerHTML = "";

  filteredRecords.forEach(function (record) {
    var row = `<tr>
      <td>${record.date}</td>
      <td>${record.description}</td>
      <td>${record.category}</td>
      <td>${record.amount}</td>
      <td>${record.type}</td>
      <td>${record.payment}</td>
      <td>
        <button onclick="editRecord('${record.id}')">Edit</button>
        <button onclick="deleteRecord('${record.id}')">Delete</button>
      </td>
    </tr>`;
    recordsTable.innerHTML += row;
  });

  //  Update Profit/Loss Summary
  var totalIncome = filteredRecords
    .filter(r => r.type === "Income")
    .reduce((sum, r) => sum + Number(r.amount), 0);

  var totalExpense = filteredRecords
    .filter(r => r.type === "Expense")
    .reduce((sum, r) => sum + Number(r.amount), 0);

  var netBalance = totalIncome - totalExpense;

  document.getElementById("totalIncome").textContent = "Income: ₹" + totalIncome;
  document.getElementById("totalExpense").textContent = "Expense: ₹" + totalExpense;

  var netElement = document.getElementById("netBalance");
  netElement.textContent = "Net: ₹" + netBalance;

  //  Color net balance based on profit/loss
  if (netBalance > 0) {
    netElement.className = "profit";
  } else if (netBalance < 0) {
    netElement.className = "loss";
  } else {
    netElement.className = "neutral";
  }
}

// Create or Update record
function createRecord(e) {
  e.preventDefault();

  var recordData = {
    description: document.getElementById("description").value,
    amount: document.getElementById("amount").value,
    type: document.getElementById("type").value,
    date: document.getElementById("date").value,
    category: document.getElementById("category").value,
    payment: document.getElementById("payment").value,
  };

  if (editId) {
    //  Update existing record
    fetch(API_URL + "/" + editId, {
      method: "PUT",
      body: JSON.stringify(recordData),
      headers: { "Content-type": "application/json" },
    })
      .then(response => {
        if (response.ok) {
          // alert("Record updated successfully!");
          editId = null;
          document.getElementById("submitBtn").textContent = "Add Record";
          document.querySelector("form").reset();
          getExpenses();
        }
      })
      .catch(error => console.log("Error updating record:", error));
  } else {
    //  Create new record
    fetch(API_URL, {
      method: "POST",
      body: JSON.stringify(recordData),
      headers: { "Content-type": "application/json" },
    })
      .then(response => {
        if (response.ok) {
         // alert("Record created successfully!");
          document.querySelector("form").reset();
          getExpenses();
        }
      })
      .catch(error => console.log("Error creating record:", error));
  }
}

// Edit record
function editRecord(id) {
  fetch(API_URL + "/" + id, { method: "GET" })
    .then(response => response.json())
    .then(record => {
      // Fill form with existing values
      document.getElementById("date").value = record.date;
      document.getElementById("description").value = record.description;
      document.getElementById("category").value = record.category;
      document.getElementById("amount").value = record.amount;
      document.getElementById("type").value = record.type;
      document.getElementById("payment").value = record.payment;

      editId = id; // set global edit id
      document.getElementById("submitBtn").textContent = "Update Record";
    })
    .catch(error => console.log("Error editing record:", error));
}

// Delete record
function deleteRecord(id) {
//  if (!confirm("Are you sure you want to delete this record?")) return;

  fetch(API_URL + "/" + id, { method: "DELETE" })
    .then(response => {
      if (response.ok) {
        // alert("Record deleted successfully!");
        getExpenses();
      }
    })
    .catch(error => console.log("Error deleting record:", error));
}

// Load records on page load
window.onload = getExpenses;    