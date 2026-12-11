let students = [];
let nextId = 1;

let form = document.getElementById("form");
let nameInput = document.getElementById("name");
let emailInput = document.getElementById("email");
let marksInput = document.getElementById("marks");
let searchInput = document.getElementById("search");
let highInput = document.getElementById("high");
let list = document.querySelector("#list");

function showStudents() {
  let searchName = searchInput.value.toLowerCase();
  let shownStudents = students.filter(function(student) {
    let nameMatches = searchName === "" || student.name.toLowerCase() === searchName;
    let marksMatch = highInput.checked === false || student.marks > 75;
    return nameMatches && marksMatch;
  });

  let rows = "";
  for (let i = 0; i < shownStudents.length; i++) {
    rows = rows + "<li>" + shownStudents[i].name + " - " + shownStudents[i].email + " - " + shownStudents[i].marks + " <button id=\"" + shownStudents[i].id + "\">Delete</button></li>";
  }

  if (rows === "") {
    list.innerHTML = "<li>No students found</li>";
  } else {
    list.innerHTML = rows;
  }

  document.getElementById("total").textContent = students.length;

  if (students.length === 0) {
    document.getElementById("average").textContent = 0;
    document.getElementById("top").textContent = "None";
  } else {
    let totalMarks = students.reduce(function(total, student) {
      return total + student.marks;
    }, 0);
    document.getElementById("average").textContent = totalMarks / students.length;

    let topStudent = students.reduce(function(top, student) {
      if (student.marks > top.marks) {
        return student;
      }
      return top;
    }, students[0]);
    document.getElementById("top").textContent = topStudent.name;
  }
}

function deleteStudent(id) {
  students = students.filter(function(student) {
    return student.id !== id;
  });
  showStudents();
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  let name = nameInput.value;
  let email = emailInput.value;
  let marks = Number(marksInput.value);

  if (name === "" || email === "" || marksInput.value === "") {
    document.getElementById("message").textContent = "Fill in all three fields.";
  } else if (marks < 0 || marks > 100) {
    document.getElementById("message").textContent = "Marks must be from 0 to 100.";
  } else {
    students.push({ id: nextId, name: name, email: email, marks: marks });
    nextId = nextId + 1;
    document.getElementById("message").textContent = "Student added.";
    nameInput.value = "";
    emailInput.value = "";
    marksInput.value = "";
    showStudents();
  }
});

searchInput.addEventListener("input", showStudents);
highInput.addEventListener("change", showStudents);
list.addEventListener("click", function(event) {
  deleteStudent(Number(event.target.id));
});

showStudents();
