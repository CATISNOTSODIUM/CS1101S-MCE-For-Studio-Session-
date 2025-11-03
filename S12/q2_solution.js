/*

CS1101S Lecture L11: CSE Machine

This program contains a CSE machine for a simple
functional programming language, including:
* literal values: numbers, booleans, strings
* conditional statements and expressions
* sequences and blocks
* simple functions (body consists of a single 
                    return statement)

Examples at the end of the program
*/

function evaluate(program) { 
    let C = list(make_block(program));
    let S = null;
    let E = the_global_environment;
    while (! is_null(C)) {
        const command = head(C);
        C = tail(C);
        display_command(command);
        display_control_pretty(C);
        display_stash_pretty(S);   
        display_environment_pretty(E);
        display("*******************************************************************");
        // expressions and statements
        if (is_literal(command)) {
            S = pair(literal_value(command), S);
        } else if (is_binary_operator_combination(command)) {
            C = pair(first_operand(command),
                 pair(second_operand(command),
                  pair(make_binary_operator_instruction(
                   operator_symbol(command)),
                   C)));
        } else if (is_unary_operator_combination(command)) {
            C = pair(first_operand(command),
                  pair(make_unary_operator_instruction(
                   operator_symbol(command)),
                   C));
        } else if (is_sequence(command)) {
            const body = sequence_statements(command);
            C = is_null(body)
                ? pair(make_literal(undefined), C)
                : is_null(tail(body))
                ? pair(head(body), C)
                : pair(head(body),
                    pair(make_pop_instruction(),
                      pair(make_sequence(tail(body)),
                        C)));
        } else if (is_conditional(command)) {
            C = pair(conditional_predicate(command),
                  pair(make_branch_instruction(
                         conditional_consequent(command),
                         conditional_alternative(command)),
                    C));
        } else if (is_block(command)) {
            const locals = scan_out_declarations(
                             block_body(command));
            const unassigneds = list_of_unassigned(locals);
            C = pair(block_body(command),
                  pair(make_env_instruction(E),
                    C));
            E = extend_environment(locals, unassigneds, E);
        } else if (is_declaration(command)) {
            C = pair(make_assignment(
                       declaration_symbol(command),
                       declaration_value_expression(command)),
                     C);
        } else if (is_name(command)) {
            S = pair(lookup_symbol_value(
                         symbol_of_name(command),
                         E),
                     S);
        } else if (is_assignment(command)) {
            C = pair(assignment_value_expression(command),
                  pair(make_assign_instruction(
                         assignment_symbol(command)),
                       C));
        } else if (is_while_loop(command)) {
            C = pair(
                  make_conditional_statement(
                    while_loop_predicate(command),
                    make_sequence(
                      list(while_loop_body(command),
                           command)),
                    make_sequence(null)),
                  C);
        } else if (is_for_loop(command)) {
            C = pair(
                  make_block(
                    make_sequence(
                      list(
                        for_loop_init(command),
                        make_while_loop(
                          for_loop_predicate(command),
                          make_sequence(
                            list(
                              for_loop_body(command),
                              for_loop_update(command)
                              )))))), C);
                        
        // machine instructions
        } else if (is_pop_instruction(command)) {
            S = tail(S);
        } else if (is_binary_operator_instruction(command)) {
            S = pair(apply_binary(operator_instruction_symbol(command),
                                  head(tail(S)), head(S)),
                 tail(tail(S)));
        } else if (is_unary_operator_instruction(command)) {
            S = pair(apply_unary(operator_instruction_symbol(command),
                       head(S)),
                 tail(S));
        } else if (is_branch_instruction(command)) {
            C = pair(is_truthy(head(S))
                     ? branch_instruction_consequent(command)
                     : branch_instruction_alternative(command),
                     C);
            S = tail(S);
        } else if (is_assign_instruction(command)) {
            assign_symbol_value(
               assign_instruction_symbol(command), 
               head(S),
               E);
        } else if (is_env_instruction(command)) {
            E = env_instruction_environment(command);
        } else {
           error(command, "unknown command:");
        }
    }
    return head(S); 
}

// scan_out_declarations and list_of_unassigned
// (SICP JS 4.1.1)

function scan_out_declarations(component) {
    return is_sequence(component)
           ? accumulate(append,
                        null,
                        map(scan_out_declarations,
                            sequence_statements(component)))
           : is_declaration(component)
           ? list(declaration_symbol(component))
           : null;
}

function list_of_unassigned(symbols) {
    return map(symbol => "*unassigned*", symbols);
}

function apply_binary(operator, op1, op2) {
    return operator === "+"
           ? op1 + op2
           : operator === "-"
           ? op1 - op2 
           : operator === "*" 
           ? op1 * op2 
           : operator === "/" 
           ? op1 / op2
           : operator === "%" 
           ? math_pow(op1, op2)
           : operator === "<" 
           ? op1 < op2
           : operator === ">" 
           ? op1 > op2
           : operator === "<=" 
           ? op1 <= op2
           : operator === ">=" 
           ? op1 >= op2
           : operator === "===" 
           ? op1 === op2
           : operator === "!==" 
           ? op1 !== op2
           : error(operator, "Unknown operator");
}

function apply_unary(operator, op) {
    return operator === "-unary"
           ? - op
           : operator === "!"
           ? ! op
           : error(operator, "Unknown operator");
}
//
// syntax functions (SICP JS 4.1.2)
//

function is_tagged_list(component, the_tag) {
    return is_pair(component) && head(component) === the_tag;
}

// literals

function is_literal(component) {
    return is_tagged_list(component, "literal");
}
function literal_value(component) {    
    return head(tail(component));
}
function make_literal(val) {
    return list("literal", val);
}

// names

function is_name(component) {
    return is_tagged_list(component, "name");
}
function make_name(symbol) {
    return list("name", symbol);
}
function symbol_of_name(component) {
    return head(tail(component));
}

// operator combinations

function is_operator_combination(component) {	    
    return is_unary_operator_combination(component) ||
           is_binary_operator_combination(component);
}
function is_unary_operator_combination(component) {	    
    return is_tagged_list(component, "unary_operator_combination");
}
function is_binary_operator_combination(component) {	    
    return is_tagged_list(component, "binary_operator_combination");
}
function operator_symbol(component) {
    return list_ref(component, 1);
}
function first_operand(component) {
    return list_ref(component, 2);
}
function second_operand(component) {
    return list_ref(component, 3);
}

// sequences

function is_sequence(stmt) {
   return is_tagged_list(stmt, "sequence");
}
function sequence_statements(stmt) {   
   return head(tail(stmt));
}
function make_sequence(stmts) {   
   return list("sequence", stmts);
}

// conditionals 

function is_conditional(component) {
    return is_tagged_list(component, "conditional_expression") ||
           is_tagged_list(component, "conditional_statement");
}
function conditional_predicate(component) {
   return list_ref(component, 1);
}
function conditional_consequent(component) {
   return list_ref(component, 2);
}
function conditional_alternative(component) {
   return list_ref(component, 3);
}
function make_conditional_expression(pred, cons, alt) {
    return list("conditional_expression", pred, cons, alt);
}
function make_conditional_statement(pred, cons, alt) {
    return list("conditional_statement", pred, cons, alt);
}

// blocks 

function is_block(component) {
    return is_tagged_list(component, "block");
}
function block_body(component) {
    return head(tail(component));
}
function make_block(statement) {
    return list("block", statement);
}

// declarations 

function is_declaration(component) {
    return is_tagged_list(component, "constant_declaration") ||
           is_tagged_list(component, "variable_declaration") ||
           is_tagged_list(component, "function_declaration");
}
function declaration_symbol(component) {
    return symbol_of_name(head(tail(component)));
}
function declaration_value_expression(component) {
    return head(tail(tail(component)));
}
function make_constant_declaration(name, value_expression) {
    return list("constant_declaration", name, value_expression);
}

// assignments 

function is_assignment(component) {
    return is_tagged_list(component, "assignment");
}
function assignment_symbol(component) {
    return head(tail(head(tail(component))));
}
function assignment_value_expression(component) {
    return head(tail(tail(component)));
}
function make_assignment(symbol, expression) {
    return list("assignment", 
                make_name(symbol),
                expression);
}

// while loops

function is_while_loop(comp) {
    return is_tagged_list(comp, "while_loop");
}
function while_loop_predicate(comp) {
    return list_ref(comp, 1);
}
function while_loop_body(comp) {
    return list_ref(comp, 2);
}
function make_while_loop(pred, body) {
    return list("while_loop", pred, body);
}

// for loops 

function is_for_loop(component) {
    return is_tagged_list(component, "for_loop");
}
function for_loop_init(comp) {
    return list_ref(comp, 1);
}
function for_loop_predicate(comp) {
    return list_ref(comp, 2);
}
function for_loop_update(comp) {
    return list_ref(comp, 3);
}
function for_loop_body(comp) {
    return list_ref(comp, 4);
}

//
// CSE machine instructions
//

// operators instructions

function is_binary_operator_instruction(component) {	    
    return is_tagged_list(component, "binop");
}
function is_unary_operator_instruction(component) {	    
    return is_tagged_list(component, "unop");
}
function operator_instruction_symbol(component) {
    return list_ref(component, 1);
}
function make_binary_operator_instruction(symbol) {
    return list("binop", symbol);
}
function make_unary_operator_instruction(symbol) {
    return list("unop", symbol);
}

// assign instructions

function is_assign_instruction(component) {
    return is_tagged_list(component, "asgn");
}
function assign_instruction_symbol(component) {
    return head(tail(component));
}
function make_assign_instruction(symbol) {
    return list("asgn", symbol);
}

// pop instructions

function is_pop_instruction(component) {	    
    return is_tagged_list(component, "pop");
}
function make_pop_instruction() {
    return list("pop");
}

// branch instructions

function is_branch_instruction(component) {
    return is_tagged_list(component, "branch");
}
function branch_instruction_consequent(component) {
   return list_ref(component, 1);
}
function branch_instruction_alternative(component) {
   return list_ref(component, 2);
}
function make_branch_instruction(consequent, alternative) {
    return list("branch", consequent, alternative);
}

// environment instructions

function is_env_instruction(component) {
    return is_tagged_list(component, "env");
}
function env_instruction_environment(component) {
   return list_ref(component, 1);
}
function make_env_instruction(environment) {
    return list("env", environment);
}

//
// evaluator data structures (SICP JS 4.1.3)
//

// Booleans

function is_truthy(x) {
    return is_boolean(x) 
           ? x
           : error(x, "boolean expected, received");
}

//
// environments
//

function enclosing_environment(env) { return tail(env); }

function first_frame(env) { return head(env); }

const the_empty_environment = null;

function make_frame(symbols, values) { return pair(symbols, values); }

function frame_symbols(frame) { return head(frame); }

function frame_values(frame) { return tail(frame); }

function extend_environment(symbols, vals, base_env) {
    return length(symbols) === length(vals)
           ? pair(make_frame(symbols, vals), base_env)
           : length(symbols) < length(vals)
           ? error("too many arguments supplied: " + 
                   stringify(symbols) + ", " + 
                   stringify(vals))
           : error("too few arguments supplied: " + 
                   stringify(symbols) + ", " + 
                   stringify(vals));
}

function lookup_symbol_value(symbol, env) {
    function env_loop(env) {
        function scan(symbols, vals) {
            return is_null(symbols)
                   ? env_loop(enclosing_environment(env))
                   : symbol === head(symbols)
                   ? head(vals)
                   : scan(tail(symbols), tail(vals));
        }
        if (env === the_empty_environment) {
            error(symbol, "unbound name");
        } else {
            const frame = first_frame(env);
            return scan(frame_symbols(frame), frame_values(frame));
        }
    }
    return env_loop(env);
}

function assign_symbol_value(symbol, val, env) {
    function env_loop(env) {
        function scan(symbols, vals) {
            return is_null(symbols)
                   ? env_loop(enclosing_environment(env))
                   : symbol === head(symbols)
                   ? set_head(vals, val)
                   : scan(tail(symbols), tail(vals));
        } 
        if (env === the_empty_environment) {
            error(symbol, "unbound name -- assignment");
        } else {
            const frame = first_frame(env);
            return scan(frame_symbols(frame), frame_values(frame));
        }
    }
    return env_loop(env);
}

// global environment (SICP JS 4.1.4)

function is_primitive_function(fun) {
    return is_tagged_list(fun, "primitive");
}

function primitive_implementation(fun) { return head(tail(fun)); }

const primitive_functions = list(
       list("head",    head             ),
       list("tail",    tail             ),
       list("pair",    pair             ),
       list("list",    list             ),
       list("is_null", is_null          ),
       list("display", display          ),
       list("error",   error            ),
       list("math_abs", math_sin        ),
       list("parse",    parse           ),
       list("math_pow",math_pow         )
       );
const primitive_function_symbols =
    map(head, primitive_functions);
const primitive_function_objects =
    map(fun => list("primitive", head(tail(fun))),
        primitive_functions);

const primitive_constants = list(list("undefined", undefined),
                                 list("Infinity",  Infinity),
                                 list("math_PI",   math_PI),
                                 list("math_E",    math_E),
                                 list("NaN",       NaN)
                                );
const primitive_constant_symbols =
    map(c => head(c), primitive_constants);
const primitive_constant_values =
    map(c => head(tail(c)), primitive_constants);

function apply_primitive_function(fun, arglist) {
    return apply_in_underlying_javascript(
               primitive_implementation(fun), arglist);
}

function setup_environment() {
    return extend_environment(append(primitive_function_symbols,
                                     primitive_constant_symbols),
                              append(primitive_function_objects, 
                                     primitive_constant_values),
                              the_empty_environment);
}

const the_global_environment = setup_environment();
const the_global_frame = head(the_global_environment);

//
// testing
//
function display_environment_pretty(E) {
    display("ENVIRONMENT");
    for_each(frame => {
         if (frame === the_global_frame) {
             // skip
         } else {
             const names = head(frame);
             const values = tail(frame); // should have the same length
             for (let i = 0; i < length(names); i = i + 1) {
                 if (list_ref(values, i) === "*unassigned*") {
                     display(list_ref(names, i) + ": unassigned");
                 } else {
                     display(list_ref(names, i) + ": " + stringify(list_ref(values, i)));
                 }
             }
        }
    }, E);
}

function stringify_command(cmd, depth) {
        if (depth >= 2) {
            return "_";
        }
        if (is_env_instruction(cmd)) {
            return "env";
        } else if (is_list(cmd)) {
            return "( " + accumulate((x, y) => x + " " + y, "", map(
                    c => stringify_command(c, depth + 1), cmd
                )) + ")";
        } else if (is_string(cmd)) {
            return cmd;
        } else {
            return stringify(cmd);
        }
    }

function display_command(cmd) {
    display("INSTRUCTION: " + stringify_command(cmd, 0));
}

function display_control_pretty(C) {
    display("CONTROL: " + accumulate((x, y) => stringify_command(x, 0) + " | " + y, "",
        map(c => stringify_command(c, 0), C)));
}

function display_stash_pretty(S) {
    display("STASH: " + accumulate((x, y) => stringify_command(x, 0) + " |  " + y, "", S));
}


// Returns false if this program is invalid
function check_names(cmp, env) {
    if (is_literal(cmp)) {
        // do nothing
    } else if (is_binary_operator_combination(cmp)) {
        check_names(first_operand(cmp), env);
        check_names(second_operand(cmp), env);
    } else if (is_unary_operator_combination(cmp)) {
        check_names(first_operand(cmp), env);
    } else if (is_sequence(cmp)) {
        const stmts = sequence_statements(cmp);
        for_each(stmt => check_names(stmt, env), stmts);
    } else if (is_conditional(cmp)) {
        check_names(conditional_predicate(cmp), env);
        check_names(conditional_consequent(cmp), env);
        check_names(conditional_alternative(cmp), env);
    } else if (is_block(cmp)) {
        const body = block_body(cmp);
        const names = scan_out_declarations(body);
        const values = list_of_unassigned(names);
        const new_env = extend_environment(names, values, env);
        check_names(body, new_env);
    } else if (is_declaration(cmp)) {
        check_names(declaration_value_expression(cmp), env);
        check_names(declaration_value_expression(cmp), env);
    } else if (is_name(cmp)) {
        lookup_symbol_value(symbol_of_name(cmp), env);
    } else if (is_assignment(cmp)) {
        check_names(make_name(assignment_symbol(cmp)), env);
        check_names(assignment_value_expression(cmp), env);
    } else if (is_while_loop(cmp)) {
        check_names(while_loop_predicate(cmp), env);
        check_names(while_loop_body(cmp), env);
    } else if (is_for_loop(cmp)) {
        // Tricky
        const flatten = xs => accumulate(append, null, xs);
        const names = scan_out_declarations(
            flatten(list(
                for_loop_init(cmp)
                , for_loop_predicate(cmp)
                , for_loop_update(cmp)
                , for_loop_body(cmp))));
        const values = list_of_unassigned(names);
        const for_loop_env = extend_environment(names, values, env);
        check_names(for_loop_init(cmp), for_loop_env);
        check_names(for_loop_predicate(cmp), for_loop_env);
        check_names(for_loop_update(cmp), for_loop_env);
        check_names(for_loop_body(cmp), for_loop_env);
    } else {
        display(cmp);
        error("Unexpected command");
    }
}


function check_names_from_string(string) {
    const prog = parse(string);
    return check_names(make_block(prog), the_global_environment);
}

function parse_and_evaluate(string) {
    return evaluate(parse(string));
}
check_names_from_string("for (let i = 0; i < 10; i = j + 1) {1; }");
