// Price calculator on the comparison pages (/alternatives/...).
// Each page passes its own prices in <script type="application/json" id="qb-data">:
//   name      the other product
//   unit      what it calls a business, [one, many]
//   plans     [{ name, price, users, max, extra }], US list prices a month for one business
//             users: people included, extra: price for each person above that, max: most people allowed
//   none      { plan, verdict } when no plan fits that many people
//   several   optional, added to the saving for more than one business
// When the total is 59 USD or less, one person is pointed to the free desktop edition (#qb-free).
// With plan buttons (radios named qb-pick) the visitor picks the plan. Without them, the first plan that fits is used.
(() => {
  const users = document.getElementById("qb-users");
  const biz = document.getElementById("qb-biz");
  const source = document.getElementById("qb-data");
  if (!users || !biz || !source) return;
  const data = JSON.parse(source.textContent);
  const picks = [...document.querySelectorAll("input[name=qb-pick]")];
  const free = document.getElementById("qb-free");
  const flat = 59;
  const alone = "Working alone? The Manager desktop edition is free.";
  const steady = "Manager Cloud stays at 59 USD a month, whatever the number of people and businesses.";
  const fmt = (n) => n.toLocaleString("en-US");
  const set = (id, text) => { document.getElementById(id).textContent = text; };

  const update = () => {
    const u = Number(users.value);
    const b = Number(biz.value);
    set("qb-users-out", u);
    set("qb-biz-out", b);
    users.setAttribute("aria-valuetext", u === 1 ? "1 person" : `${u} people`);
    biz.setAttribute("aria-valuetext", b === 1 ? "1 business" : `${b} businesses`);

    const fits = (p) => !p.max || u <= p.max;
    const plan = (picks.length ? [data.plans[picks.find((p) => p.checked).value]] : data.plans).find(fits);
    free.hidden = true;
    if (!plan) {
      set("qb-plan", data.none.plan);
      set("qb-price", "—");
      set("qb-verdict", data.none.verdict);
      return;
    }
    const extra = plan.extra ? Math.max(0, u - plan.users) : 0;
    const total = (plan.price + extra * (plan.extra || 0)) * b;
    const people = extra ? ` + ${extra} extra ${extra === 1 ? "person" : "people"}` : "";
    set("qb-plan", `${plan.name} plan${people}${b > 1 ? ` × ${b} ${data.unit[1]}` : `, 1 ${data.unit[0]}`}`);
    set("qb-price", `${fmt(total)} USD`);
    if (total > flat) {
      const saving = `${fmt(total - flat)} USD less a month with Manager Cloud, or ${fmt((total - flat) * 12)} USD a year.`;
      set("qb-verdict", b > 1 && data.several ? `${saving} ${data.several}` : saving);
    } else {
      free.hidden = u > 1;
      set("qb-verdict", u > 1 ? steady : alone);
    }
  };

  for (const el of [users, biz, ...picks]) el.addEventListener("input", update);
  update();
})();
