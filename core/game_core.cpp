// Eduplay game rules core. Compiled to WebAssembly and called by the browser UI.
// Pure functions keep demo economy/progression rules deterministic and portable.
extern "C" {

__attribute__((visibility("default"))) int eduplay_spend(int balance, int price) {
    if (balance < 0 || price < 0 || balance < price) return -1;
    return balance - price;
}

__attribute__((visibility("default"))) int eduplay_reward(int balance, int amount) {
    if (balance < 0 || amount < 0) return balance < 0 ? 0 : balance;
    const int max_value = 2000000000;
    return balance > max_value - amount ? max_value : balance + amount;
}

__attribute__((visibility("default"))) int eduplay_player_level(int total_exp) {
    if (total_exp < 0) return 1;
    int level = 1;
    int remaining = total_exp;
    int requirement = 100;
    while (remaining >= requirement && level < 999) {
        remaining -= requirement;
        ++level;
        requirement = 100 + (level - 1) * 50;
    }
    return level;
}

__attribute__((visibility("default"))) int eduplay_exp_progress(int total_exp) {
    if (total_exp < 0) return 0;
    int level = 1;
    int remaining = total_exp;
    int requirement = 100;
    while (remaining >= requirement && level < 999) {
        remaining -= requirement;
        ++level;
        requirement = 100 + (level - 1) * 50;
    }
    return requirement > 0 ? (remaining * 100) / requirement : 0;
}

__attribute__((visibility("default"))) int eduplay_can_enter_level(int completed_levels, int level_number) {
    if (completed_levels < 0 || level_number < 1) return 0;
    return level_number <= completed_levels + 1 ? 1 : 0;
}

__attribute__((visibility("default"))) int eduplay_streak_bonus(int streak) {
    if (streak >= 20) return 100;
    if (streak >= 10) return 45;
    if (streak >= 5) return 20;
    if (streak >= 3) return 10;
    return 0;
}

}