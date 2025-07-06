/* eslint-disable react/prop-types */
import { useState } from "react";
import axiosInstance from "../../../AuthMidleware";

import { Box, Typography } from "@mui/material";
import { Dialog } from "primereact/dialog";
import { RadioButton } from "primereact/radiobutton";
import { InputNumber } from "primereact/inputnumber";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";

import { colors } from "../../../Const";

function AddNote({ invoiceData, resaId, open, onClose, showToast, toast }) {
  const [loading, setLoading] = useState(false);
  const [typeNote, setTypeNote] = useState("Credit Note");
  const [amount, setAmount] = useState(null);
  const [description, setDescription] = useState("");

  const maxAmount = invoiceData.data.totalClaim;

  const handleSave = async () => {
    setLoading(true);
    try {
      const payload = {
        TagSearch: typeNote === "Credit Note" ? "CREDIT" : "DEBIT",
        resa_id: resaId,
        ref_invoice: invoiceData.data.invoiceNo,
        description: description,
        claim_total: amount,
      };
      const response = await axiosInstance.post("/accounting/Note", payload);
      if (response.status === 201) {
        showToast(toast, "success", "Success", response.data.message);
      } else {
        showToast(toast, "error", "Error", response.data.error);
      }
    } catch (err) {
      showToast(
        toast,
        "error",
        "Error",
        err.response ? String(err.response.data) : String(err.message)
      );
    } finally {
      setLoading(false);
      onClose();
    }
  };

  const handleAmountChange = (e) => {
    const value = e.value;
    if (typeNote === "Credit Note" && value > maxAmount) {
      setAmount(maxAmount);
    } else {
      setAmount(value);
    }
  };

  return (
    <Dialog
      header={
        "Add Invoice on " +
        invoiceData.data.invoiceNo +
        " for " +
        invoiceData.data.payingAgency +
        " in " +
        invoiceData.data.currency
      }
      visible={open}
      onHide={onClose}
      style={{ width: "40%", minHeight: "50%" }}
      footer={
        <Button
          label="Save"
          className="p-button"
          loading={loading}
          style={{ backgroundColor: colors.success, border: "none" }}
          onClick={handleSave}
        />
      }
    >
      <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 3 }}>
        {/* Note Type */}
        <Box className="NoteType">
          <Typography variant="subtitle1">Select Note Type:</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <RadioButton
                inputId="credit"
                name="noteType"
                value="Credit Note"
                onChange={(e) => setTypeNote(e.value)}
                checked={typeNote === "Credit Note"}
              />
              <label htmlFor="credit">Credit Note</label>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <RadioButton
                inputId="debit"
                name="noteType"
                value="Debit Note"
                onChange={(e) => setTypeNote(e.value)}
                checked={typeNote === "Debit Note"}
              />
              <label htmlFor="debit">Debit Note</label>
            </Box>
          </Box>
        </Box>

        {/* Value */}
        <Box className="Value">
          <Typography variant="subtitle1">Select a Value:</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <InputNumber
              value={amount}
              onValueChange={handleAmountChange}
              mode="decimal"
              minFractionDigits={2}
              maxFractionDigits={2}
              suffix={"  " + invoiceData.data.currency}
              placeholder="Enter amount"
              max={typeNote === "Credit Note" ? maxAmount : null}
            />
            {typeNote === "Credit Note" && (
              <Typography variant="body2" color="textSecondary">
                Max: {maxAmount.toFixed(2)} {invoiceData.data.currency}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Description */}
        <Box className="Description">
          <Typography variant="subtitle1">Description:</Typography>
          <InputTextarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter a description"
            rows={4}
            style={{ width: "100%" }}
          />
        </Box>
      </Box>
    </Dialog>
  );
}

export default AddNote;
