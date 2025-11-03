/**
 * A modified version for display environment to make things cleaner.
 */

function display_environment_pretty(E) {
    display("---- Environment ----");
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
            return "...";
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
    display("---- instruction ----");
    display_list(stringify_command(cmd, 0));
}


function display_control_pretty(C) {
    display("---- control ----");
    display_list(map(c => stringify_command(c, 0), C));
}

function display_stash_pretty(S) {
    display("---- Stash ----");
    display_list(accumulate((x, y) => stringify_command(x, 0) + " " + y, "", S));
}
