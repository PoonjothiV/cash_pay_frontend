import { useState } from "react";
import { createTransaction } from "../service/transactions";

const SpendForm = ({ user, setUser }) => {
  const [vendor, setVendor] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [photo, setPhoto] = useState(null);

  // Handle image upload
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG, JPEG, PNG images are allowed");
      return;
    }

    setPhoto(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const spendAmount = Number(amount);

    if (!vendor || !spendAmount || spendAmount <= 0) {
      alert("Please fill all required fields");
      return;
    }

    if (spendAmount > (user.balance || 0)) {
      alert("Insufficient balance");
      return;
    }

    if (!user.id) {
      alert("User ID missing. Please re-login.");
      return;
    }

    // Prepare FormData
    const formData = new FormData();
    formData.append("userId", user.id);
    formData.append("amount", spendAmount);
    formData.append("description", description);
    formData.append("vendor", vendor);

    if (photo) {
      formData.append("image", photo);
    }

    try {
      const result = await createTransaction(formData);
      if (result.success) {
        // 🔽 Reduce user balance locally
        // Backend returns newBalance if we want to be precise:
        const newBalance = result.data.newBalance !== undefined ? result.data.newBalance : (user.balance || 0) - spendAmount;

        const updatedUser = {
          ...user,
          balance: newBalance,
        };
        setUser(updatedUser);

        // 🔄 Reset form
        setVendor("");
        setDescription("");
        setAmount("");
        setPhoto(null);
        alert("Expense saved successfully");
      } else {
        alert(result.message || "Failed to save expense");
      }
    } catch (err) {
      console.error("Submit error", err);
      alert("An error occurred during submission");
    }
  };

  return (
    <div className="bg-white p-6 rounded shadow max-w-lg">
      <h3 className="text-lg font-semibold mb-4">
        Spend Amount
      </h3>

      <form onSubmit={handleSubmit}>
        {/* Vendor */}
        <div className="mb-4">
          <label className="block mb-1 font-medium">Vendor</label>
          <input
            type="text"
            value={vendor}
            onChange={(e) => setVendor(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            placeholder="Vendor name"
            required
          />
        </div>

        {/* Description */}
        <div className="mb-4">
          <label className="block mb-1 font-medium">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            placeholder="Optional"
          />
        </div>

        {/* Amount */}
        <div className="mb-4">
          <label className="block mb-1 font-medium">Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            placeholder="Enter amount"
            required
          />
        </div>

        {/* Photo Upload */}
        <div className="mb-6">
          <label className="block mb-2 font-medium">
            Photo
          </label>

          <label className="flex items-center gap-2 text-blue-600 cursor-pointer">
            📷 <span>Upload Photo</span>
            <input
              type="file"
              accept="image/png, image/jpeg, image/jpg"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </label>

          {photo && (
            <p className="text-green-600 text-sm mt-1">
              Photo selected ✔ ({photo.name})
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 font-semibold"
        >
          Submit
        </button>
      </form>
    </div>
  );
};

export default SpendForm;
