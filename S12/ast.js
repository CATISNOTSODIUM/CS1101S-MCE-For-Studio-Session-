// Source 4
// Literal
draw_data(
    display_list(parse("1;"))
);
// Names 
draw_data(
    display_list(parse("x;"))
);
// Sequences
draw_data(
    display_list(parse("1; x; 3;"))
);
// Binary expressions 
draw_data(
    display_list(parse("1 + 2;"))
);
// Declaration
draw_data(
    display_list(parse("const x = 1;"))
);
// Block
draw_data(
    display_list(parse("{const x = 1; }"))
);
// While loop
draw_data(
    display_list(parse("while (true) { 1; 2; }"))
);
// For loop
draw_data(
    display_list(parse("for (let i = 0; i < 10; i = i + 1) { 1; 2; }"))
);