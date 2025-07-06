import { useState, useRef } from "react";
import axiosInstance from "../../AuthMidleware";

import { Box, Typography } from "@mui/material";
import { Calendar } from "primereact/calendar";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";

import CashPanel from "../../components/Accounting/CashSystem/CashPanel";

import { showToast, de_formatDate } from "../../Helper";
import { colors } from "../../Const";

function CashSytem() {
  const today = new Date();
  const toast = useRef(null);

  const [loading, setLoading] = useState(false);
  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);
  const [cashInvoicedData, setCashInvoicedData] = useState(null);
  const [cashNotInvoicedData, setCashNotInvoicedData] = useState(null);

  const fetchData = async (controller) => {
    setLoading(true);
    try {
      const response = await axiosInstance.get("/accounting/CashToInvoice", {
        params: {
          DateFrom: de_formatDate(dateFrom),
          DateTo: de_formatDate(dateTo),
        },
        signal: controller.signal,
      });
      if (response.status === 200) {
        setCashInvoicedData(response.data.cashInvoiced);
        setCashNotInvoicedData(response.data.cashNotInvoiced);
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
    }
  };

  const handleSearch = () => {
    const controller = new AbortController();
    fetchData(controller);
  };

  const handleSendToMRA = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.post(
        "/accounting/CashToInvoice",
        null,
        {
          params: {
            DateFrom: de_formatDate(dateFrom),
            DateTo: de_formatDate(dateTo),
          },
        }
      );
      if (response.status === 200) {
        const controller = new AbortController();
        fetchData(controller);
        showToast(toast, "success", "Success", response.data.error);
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
    }
  };

  const hasData =
    cashInvoicedData?.length > 0 || cashNotInvoicedData?.length > 0;

  return (
    <Box>
      <Toast ref={toast} />
      <Box
        className="SearchBar"
        sx={{ display: "flex", gap: 2, m: 2, alignItems: "center" }}
      >
        <Calendar
          value={dateFrom}
          onChange={(e) => setDateFrom(e.value)}
          placeholder="Date From"
          dateFormat="dd-mm-yy"
          maxDate={today}
          showIcon
        />
        <Calendar
          value={dateTo}
          onChange={(e) => setDateTo(e.value)}
          placeholder="Date To"
          dateFormat="dd-mm-yy"
          maxDate={dateFrom}
          showIcon
        />
        <Button label="Search" onClick={handleSearch} loading={loading} />
        {hasData && (
          <>
            <Button
              label="Send to MRA"
              severity="success"
              loading={loading}
              style={{
                backgroundColor: colors.success,
                borderColor: colors.success,
              }}
              onClick={handleSendToMRA}
            />
            <Typography variant="body2" sx={{ ml: 1 }}>
              {cashInvoicedData.length + cashNotInvoicedData.length} Cash
            </Typography>
          </>
        )}
      </Box>

      {hasData ? (
        <CashPanel
          cashInvoicedData={cashInvoicedData}
          cashNotInvoicedData={cashNotInvoicedData}
        />
      ) : cashInvoicedData ? (
        <Box sx={{ m: 2, fontStyle: "italic" }}>
          No data found for the selected dates.
        </Box>
      ) : null}
    </Box>
  );
}

export default CashSytem;
