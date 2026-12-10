let a = [1, 2];
let b = [3, 4];

let m = [...a, ...b];

let obj1 = { name: "Aman" };
let obj2 = { marks: 85 };

let mobj = { ...obj1, ...obj2 };

console.log(m);
console.log(mobj);
