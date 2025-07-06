import { useState, useRef } from "react";
import axiosInstance from "../../AuthMidleware";

import { Box } from "@mui/material";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { InputNumber } from "primereact/inputnumber";
import { FloatLabel } from "primereact/floatlabel";
import { TabView, TabPanel } from "primereact/tabview";

import InvoiceDetail from "../../components/Accounting/CreditDebitNote/InvoiceDetail";
import NoteDetail from "../../components/Accounting/CreditDebitNote/NoteDetail";

import { showToast } from "../../Helper";


function CreditDebitNote() {
  const toast = useRef(null);

  const user = JSON.parse(localStorage.getItem("user"));
  const hasCreateAccess = user?.user_access?.permissions?.includes(
    "appusers.NoteCreated"
  );
  const hasApprovalAccess = user?.user_access?.permissions?.includes(
    "appusers.NoteApproval"
  );

  const [loading, setLoading] = useState(false);
  const [resaId, setResaId] = useState(null);
  const [invoices, setInvoices] = useState([]);

  const fetchData = async (controller) => {
    setLoading(true);
    try {
      const response = await axiosInstance.get("/accounting/ServiceInvoices", {
        params: {
          ResaId: resaId,
        },
        signal: controller.signal,
      });
      if (response.status === 200) {
        setInvoices(response.data.invoices);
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

  return (
    <Box sx={{ m: 4, display: "flex", flexDirection: "column", gap: 2 }}>
      <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
        <Toast ref={toast} />
        <FloatLabel>
          <InputNumber
            id="number-input"
            useGrouping={false}
            value={resaId}
            onValueChange={(e) => setResaId(e.value)}
          />
          <label htmlFor="number-input">ResaId</label>
        </FloatLabel>
        <Button label="Search" onClick={handleSearch} loading={loading} />
      </Box>

      {invoices.length > 0 && (
        <TabView>
          <TabPanel header="Invoices">
            <InvoiceDetail
              invoices={invoices}
              resaId={resaId}
              toast={toast}
              showToast={showToast}
              hasCreateAccess={hasCreateAccess}
            />
          </TabPanel>
          <TabPanel header="Credit Note">
            <NoteDetail
              type={"CREDIT"}
              resaId={resaId}
              toast={toast}
              showToast={showToast}
              hasApprovalAccess={hasApprovalAccess}
            />
          </TabPanel>
          <TabPanel header="Debit Note">
            <NoteDetail
              type={"DEBIT"}
              resaId={resaId}
              toast={toast}
              showToast={showToast}
              hasApprovalAccess={hasApprovalAccess}
            />
          </TabPanel>
        </TabView>
      )}
    </Box>
  );
}

export default CreditDebitNote;
