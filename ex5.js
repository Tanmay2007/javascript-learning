let students = [
  { name: "Aman", marks: 80 },
  { name: "Riya", marks: 70 },
  { name: "Tanmay", marks: 90 }
];

let passedStudents = students.filter(student => student.marks > 75);

console.log(passedStudents);
