# Papa's Freezeria Customer Orders

A searchable list of every customer's order in Papa's Freezeria, for the **Customer Cravings Returns** minigame.

**Live site:** [papas-freezeria-customer-orders.vercel.app](https://papas-freezeria-customer-orders.vercel.app/)

## Why

In Customer Cravings Returns, a customer appears and you have to make their usual order from memory. With 143 customers, that's hard to remember. This site lets you narrow the list down by what the customer looks like and see their order straight away.

## How to use it

Tick what you can see about the customer:

- **Gender:** male or female
- **Headwear:** yes or no
- **Glasses:** yes or no
- **Facial hair:** yes or no
- **Skin tone:** light or dark

The list updates as you tick, showing each matching customer with their order. Tick the same box again to clear it.

## Built with

- [Next.js](https://nextjs.org) 15 and [React](https://react.dev) 19, in [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com) 4
- Customer data in a JSON file (`lib/data/Customers.json`), filtered in the browser
- Hosted on [Vercel](https://vercel.com)

## Running it locally

You need [Node.js](https://nodejs.org) 18.18 or later.

```bash
git clone https://github.com/tylerkade/papas-freezeria-customer-orders.git
cd papas-freezeria-customer-orders
npm install
npm run dev
```

Then open <http://localhost:3000>. No environment variables are needed.

## Credits

Papa's Freezeria and its characters belong to [Flipline Studios](https://www.flipline.com/). This is an unofficial fan project and isn't affiliated with them.
