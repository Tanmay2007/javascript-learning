let n = [4, 8, 2, 10, 5];
let maximum = n[0];
let minimum = n[0];
let sum = 0;

for (let i = 0; i < n.length; i++) {
  if (n[i] > maximum) {
    maximum = n[i];
  }
  if (numbers[i] < minimum) {
    minimum = n[i];
  }
  sum = sum + n[i];
}

console.log("Maximum:", maximum);
console.log("Minimum:", minimum);
console.log("Sum:", sum);
