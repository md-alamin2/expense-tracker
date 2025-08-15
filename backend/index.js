const express = require('express');
require('dotenv').config();
const cors = require('cors');
const app = express();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());



// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(process.env.MONGODB_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const db = client.db("expenseTracker");
    const expensesCollection = db.collection("expenses");

    // get apis
    app.get("/expenses", async(req, res)=>{
      const expenses = await expensesCollection.find().toArray();
      res.send(expenses)
    })

    // post apis
    app.post("/expenses", async(req, res)=>{
      const { title, amount, date, user, category } = req.body;
      // Validation
      if (!title || typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ error: 'Title is required and must be at least 3 characters.' });
      }
      if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({ error: 'Amount is required and must be a number greater than 0.' });
      }
      if (!date || isNaN(new Date(date).getTime())) {
        return res.status(400).json({ error: 'Date is required and must be a valid date.' });
      }
      const newExpense = { title, amount, date, user, category };
      const result = await expensesCollection.insertOne(newExpense);
      res.send(result);
    })

    // patch api
    app.patch("/expenses/:id", async(req, res)=>{
      const id = req.params.id;
      const { title, amount, date, user, category } = req.body;
      // Validation
      if (!title || typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ error: 'Title is required and must be at least 3 characters.' });
      }
      if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({ error: 'Amount is required and must be a number greater than 0.' });
      }
      if (!date || isNaN(new Date(date).getTime())) {
        return res.status(400).json({ error: 'Date is required and must be a valid date.' });
      }
      const query = { _id: new ObjectId(id) };
      const updatedExpense = { title, amount, date, user, category };
      const result = await expensesCollection.updateOne(query, { $set: updatedExpense });
      res.send(result);
    })

    // delete api
    app.delete("/expenses/:id", async(req, res)=>{
      const id = req.params.id;
      const query = {_id: new ObjectId(id)}
      const result = await expensesCollection.deleteOne(query);
      res.send(result);
    })

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Expense Tracker server is running');
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
