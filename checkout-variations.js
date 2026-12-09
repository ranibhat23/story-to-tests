const checkoutVariations = [
  {
    title: "Expired code", coupon: "EXPIRED", art: "expired", kind: "Negative",
    subtotal: 5000,
    context: "The coupon expired yesterday. The groceries total $50.",
    setup: "the groceries total $50 and the SAVE10 coupon expired yesterday",
    action: "the shopper presents the expired SAVE10 coupon",
    question: "What should the shopper see when the coupon has expired, and what happens to their total?",
    options: [
      ["Explain the expiry", "Show an expiry message, keep the total at $50, and let the shopper enter another code."],
      ["Show the date", "Mark the code as expired, display its expiry date, and let checkout continue at $50."]
    ]
  },
  {
    title: "Mistyped code", coupon: "SAV10", art: "typo", kind: "Negative",
    subtotal: 5000,
    context: "The coupon says SAVE10. The cashier types SAV10, missing the E.",
    setup: "the groceries total $50 and the shopper hands over a valid SAVE10 coupon",
    action: "the cashier mistypes SAVE10 as SAV10",
    question: "How should the register handle a code it doesn’t recognize?",
    options: [
      ["Let them correct it", "Highlight the entered code, keep the total unchanged, and let the cashier correct the entry."],
      ["Offer a suggestion", "Suggest SAVE10 if there is a clear match and require confirmation before applying it."]
    ]
  },
  {
    title: "Below minimum spend", coupon: "MIN60", art: "minimum", kind: "Boundary",
    subtotal: 5000,
    context: "The code requires a $60 subtotal. This cart totals $50, so it is $10 short.",
    setup: "the groceries total $50 and the coupon requires a $60 minimum subtotal",
    action: "the shopper presents the $60 minimum-spend coupon",
    question: "What should happen when a cart falls short of the coupon’s minimum spend?",
    options: [
      ["Show the shortfall", "Show that $10 more is needed and give the shopper a chance to add items."],
      ["Let checkout continue", "Explain the $60 minimum and let the shopper choose whether to pay $50 without the discount."]
    ]
  },
  {
    title: "Second discount code", coupon: "SAVE10", art: "valid", kind: "Functional",
    subtotal: 5000,
    context: "WELCOME5 is already applied to the $50 cart. The shopper presents SAVE10 as a second discount.",
    setup: "the cart subtotal is $50 and the WELCOME5 discount is already applied",
    action: "the shopper tries to combine SAVE10 with WELCOME5",
    question: "Can the shopper use both discounts? If only one applies, who chooses which one?",
    options: [
      ["Let the shopper choose", "Show both resulting totals and let the shopper choose which single code to keep."],
      ["Apply the better offer", "If codes cannot stack, select the larger saving and explain which code was replaced."]
    ]
  },
  {
    title: "Excluded items", coupon: "FOOD10", art: "excluded", kind: "Boundary",
    subtotal: 5000,
    context: "The $50 cart contains $30 of eligible groceries and a $20 item outside the offer.",
    setup: "the cart contains $30 of eligible groceries and a $20 item excluded from the FOOD10 coupon",
    action: "the shopper presents FOOD10 for the mixed cart",
    question: "Does the coupon apply to eligible items only, or does an excluded item block the offer?",
    options: [
      ["Discount eligible items", "Apply 10% to the eligible $30 only and show the $3 saving and $47 total."],
      ["Explain the exclusion", "Identify the excluded item and let the shopper remove it or keep the cart without the offer."]
    ]
  }
];
