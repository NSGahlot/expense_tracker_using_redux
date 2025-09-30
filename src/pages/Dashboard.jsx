import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { logout } from "../store/authSlice";
import {
  addExpense,
  deleteExpense,
  updateExpense,
} from "../store/expensesSlice";
import {
  addItemToCart,
  removeItemFromCart,
  fetchCartItems,
  sendCartItems,
  removeItemCompletely,
} from "../store/cartSlice";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const expenses = useSelector((state) => state.expenses.items);
  const cart = useSelector((state) => state.cart.items);
  const cartQuantity = useSelector((state) => state.cart.totalQuantity);

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [editId, setEditId] = useState(null);
  const [cartVisible, setCartVisible] = useState(false);

  useEffect(() => {
    dispatch(fetchCartItems());
  }, [dispatch]);

  useEffect(() => {
    dispatch(sendCartItems({ items: cart, totalQuantity: cartQuantity }));
  }, [cart, cartQuantity, dispatch]);

  const logoutHandler = () => {
    dispatch(logout());
    navigate("/login");
  };

  const addExpenseHandler = (e) => {
    e.preventDefault();
    if (!amount || !description || !category) return;

    const newExpense = {
      id: editId ? editId : Date.now(),
      amount: +amount,
      description,
      category,
    };

    if (editId) {
      dispatch(updateExpense(newExpense));
      setEditId(null);
    } else {
      dispatch(addExpense(newExpense));
    }

    setAmount("");
    setDescription("");
    setCategory("");
  };

  const deleteHandler = (id) => {
    dispatch(deleteExpense(id));
    dispatch(removeItemCompletely(id));
  };

  const editHandler = (exp) => {
    setAmount(exp.amount);
    setDescription(exp.description);
    setCategory(exp.category);
    setEditId(exp.id);
  };

  const toggleCartHandler = () => {
    setCartVisible((prev) => !prev);
  };

  const addToCartHandler = (item) => {
    dispatch(addItemToCart(item));
  };

  const removeFromCartHandler = (id) => {
    dispatch(removeItemFromCart(id));
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <button className="logout-btn" onClick={logoutHandler}>
          Logout
        </button>
        <button className="cart-btn" onClick={toggleCartHandler}>
          🛒 My Cart ({cartQuantity})
        </button>
      </div>

      <h1 className="dashboard-title">Welcome to Expense Tracker</h1>

      <form onSubmit={addExpenseHandler} className="expense-form">
        <div>
          <label>Amount:</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Description:</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Category:</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            <option value="">Select Category</option>
            <option value="Food">Food</option>
            <option value="Petrol">Petrol</option>
            <option value="Salary">Salary</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <button type="submit">
          {editId ? "Update Expense" : "Add Expense"}
        </button>
      </form>

      {/* Expenses Table */}
      {expenses.length > 0 && (
        <table className="expenses-table">
          <thead>
            <tr>
              <th>Amount</th>
              <th>Description</th>
              <th>Category</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((exp) => (
              <tr key={exp.id}>
                <td>{exp.amount}</td>
                <td>{exp.description}</td>
                <td>{exp.category}</td>
                <td>
                  <button onClick={() => editHandler(exp)}>Edit</button>
                  <button onClick={() => deleteHandler(exp.id)}>Delete</button>

                  <button
                    className="add-to-cart-btn"
                    onClick={() => addToCartHandler(exp)}
                  >
                    Add to Cart
                  </button>

                  {exp.amount > 20000 && (
                    <button className="premium-btn">Activate Premium</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {cartVisible && (
        <div className="cart-container">
          <h2>My Cart</h2>
          {cart.length === 0 ? (
            <p>No items in the cart</p>
          ) : (
            <>
              <ul className="cart-items">
                {cart.map((item) => (
                  <li key={item.id}>
                    <div className="cart-info">
                      <span>{item.description}</span>
                      <span>
                        ₹{item.amount} x {item.quantity}
                      </span>
                    </div>
                    <div className="cart-actions">
                      <button onClick={() => addToCartHandler(item)}>+</button>
                      <button onClick={() => removeFromCartHandler(item.id)}>
                        -
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="cart-total">
                Total: ₹
                {cart.reduce(
                  (total, item) => total + item.amount * item.quantity,
                  0
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
