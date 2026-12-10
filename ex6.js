let employee = {
  name: "Tanmay",
  role: "Intern"
};

employee.department = "Security";
employee.role = "Developer";
delete employee.department;

console.log(employee);
