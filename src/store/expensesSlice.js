import { createSlice } from "@reduxjs/toolkit";

const savedExpenses = JSON.parse(localStorage.getItem("expenses")) || [];

const initialState = {
  items: savedExpenses.map((exp) => ({ ...exp, amount: Number(exp.amount) })),
  totalAmount: savedExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0),
  premium:
    savedExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0) > 10000,
};

export const expensesSlice = createSlice({
  name: "expenses",
  initialState,
  reducers: {
    setExpenses(state, action) {
      state.items = action.payload.map((exp) => ({
        ...exp,
        amount: Number(exp.amount),
      }));
      state.totalAmount = state.items.reduce((sum, exp) => sum + exp.amount, 0);
      state.premium = state.totalAmount > 10000;

      localStorage.setItem("expenses", JSON.stringify(state.items));
    },
    addExpense(state, action) {
      const expense = {
        ...action.payload,
        amount: Number(action.payload.amount),
      };
      state.items.unshift(expense);
      state.totalAmount += expense.amount;
      state.premium = state.totalAmount > 10000;

      localStorage.setItem("expenses", JSON.stringify(state.items));
    },
    updateExpense(state, action) {
      const idx = state.items.findIndex((e) => e.id === action.payload.id);
      if (idx >= 0) {
        state.items[idx] = {
          ...action.payload,
          amount: Number(action.payload.amount),
        };
      }
      state.totalAmount = state.items.reduce((sum, exp) => sum + exp.amount, 0);
      state.premium = state.totalAmount > 10000;

      localStorage.setItem("expenses", JSON.stringify(state.items));
    },
    deleteExpense(state, action) {
      state.items = state.items.filter((exp) => exp.id !== action.payload);
      state.totalAmount = state.items.reduce((sum, exp) => sum + exp.amount, 0);
      state.premium = state.totalAmount > 10000;

      localStorage.setItem("expenses", JSON.stringify(state.items));
    },
  },
});

export const { setExpenses, addExpense, updateExpense, deleteExpense } =
  expensesSlice.actions;
export default expensesSlice.reducer;
