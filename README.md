# Papa's Freezeria Customer Orders

A searchable list of every customer's order in Papa's Freezeria, for the **Customer Cravings Returns** minigame.

**Live site:** [papas-freezeria-customer-orders.vercel.app](https://papas-freezeria-customer-orders.vercel.app/)

## Why

In Customer Cravings Returns, a customer appears and you have to make their usual order from memory. With 143 customers, that's hard to remember. This site lets you narrow the list down by what the customer looks like and see their order straight away.

## How to use it

Pick what you can see about the customer:

- **Gender:** male or female
- **Headwear:** yes or no
- **Glasses:** yes or no
- **Facial hair:** yes or no
- **Skin tone:** light or dark

Each one starts on **Any**. The list updates as you choose, showing each matching customer with their order and how many match. Set a filter back to **Any** to clear it, or use **Clear filters** to start over. If you already know the customer's name, type it in the search box instead (press `/` to jump to it). Tap or click a customer to see their order at full size, then use **Prev** / **Next**, the arrow keys, or swipe to step through the other matches.

Your choices are saved in the page address (for example `?gender=female&glasses=yes`), so refreshing the page keeps them and you can share a link to a search.

## Built with

- [Next.js](https://nextjs.org) 16 and [React](https://react.dev) 19, in [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com) 4
- Customer data in a typed TypeScript file (`lib/data/customers.ts`), filtered in the browser
- Hosted on [Vercel](https://vercel.com)

## Running it locally

You need [Node.js](https://nodejs.org) 20.9 or later.

```bash
git clone https://github.com/tylerkade/papas-freezeria-customer-orders.git
cd papas-freezeria-customer-orders
npm install
npm run dev
```

Then open <http://localhost:3000>. No environment variables are needed.

## Checks

These run automatically on GitHub for every push to `main` and every pull request. To run them yourself:

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm test            # unit tests for the filters, search and shareable links
npm run check:data  # every customer has both images, and no image is left over
npm run build
```

`check:data` needs Node.js 22.18 or later.

When you add a customer, add them to `lib/data/customers.ts` and put `<Name>.png` and `<Name>_Order.png` in `public/`.

## Credits

Papa's Freezeria and its characters belong to [Flipline Studios](https://www.flipline.com/). This is an unofficial fan project and isn't affiliated with them.
