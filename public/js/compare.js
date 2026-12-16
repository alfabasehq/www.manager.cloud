// QuickBooks Online comparison page (/alternatives/quickbooks-online/): the price calculator.
// QuickBooks Online US list prices a month (checked 16 Dec 2026): [max users, plan, price].
(() => {
  const users = document.getElementById("qb-users");
  const biz = document.getElementById("qb-biz");
  if (!users || !biz) return;
  const plans = [[1, "Simple Start", 38], [3, "Essentials", 85], [5, "Plus", 140], [25, "Advanced", 340]];
  const fmt = (n) => n.toLocaleString("en-US");
  const set = (id, text) => { document.getElementById(id).textContent = text; };

  const update = () => {
    const u = Number(users.value);
    const b = Number(biz.value);
    set("qb-users-out", u);
    set("qb-biz-out", b);
    users.setAttribute("aria-valuetext", u === 1 ? "1 person" : `${u} people`);
    biz.setAttribute("aria-valuetext", b === 1 ? "1 business" : `${b} businesses`);

    const plan = plans.find((p) => u <= p[0]);
    if (!plan) {
      set("qb-plan", "No plan for more than 25 users");
      set("qb-price", "—");
      set("qb-verdict", "Advanced, the largest QuickBooks Online plan, is for up to 25 users. Manager Cloud has no user limit.");
      return;
    }
    const total = plan[2] * b;
    set("qb-plan", `${plan[1]} plan${b > 1 ? ` × ${b} companies` : ", 1 company"}`);
    set("qb-price", `${fmt(total)} USD`);
    set("qb-verdict", total > 59
      ? `${fmt(total - 59)} USD less a month with Manager Cloud, or ${fmt((total - 59) * 12)} USD a year.`
      : "For one person and one business, QuickBooks Online costs less. Manager Cloud costs less once you add a second business, or a second person who isn't your accountant.");
  };

  users.addEventListener("input", update);
  biz.addEventListener("input", update);
  update();
})();
