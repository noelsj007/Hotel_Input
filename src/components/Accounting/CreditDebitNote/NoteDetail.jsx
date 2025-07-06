/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from "../../../AuthMidleware";

import { Box, IconButton } from "@mui/material";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";

import ClearIcon from "@mui/icons-material/Clear";
import DoneIcon from "@mui/icons-material/Done";

import { colors } from "../../../Const";

function NoteDetail({ type, resaId, toast, showToast, hasApprovalAccess }) {
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState([]);

  const fetchData = async (controller) => {
    setLoading(true);
    try {
      const response = await axiosInstance.get("/accounting/Note", {
        params: {
          ResaId: resaId,
          TagSearch: type,
        },
        signal: controller.signal,
      });
      if (response.status === 200) {
        setNotes(response.data.notes);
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

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("/accounting/Note", {
          params: {
            ResaId: resaId,
            TagSearch: type,
          },
          signal: controller.signal,
        });
        if (response.status === 200) {
          setNotes(response.data.notes);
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
    fetchData();
    return () => controller.abort();
  }, [resaId, type, toast, showToast]);

  const handleApprove = async (noteId) => {
    try {
      const response = await axiosInstance.post(
        "/accounting/NoteInvoice",
        null,
        {
          params: {
            NoteId: noteId,
            TagSearch: type,
          },
        }
      );
      if (response.status === 201) {
        showToast(toast, "success", "Success", response.message);
        const controller = new AbortController();
        fetchData(controller);
      } else {
        showToast(toast, "error", "Error", response.error);
      }
    } catch (err) {
      showToast(
        toast,
        "error",
        "Error",
        err.request.response ? err.request.response : err.message
      );
    }
  };

  const handleReject = async (noteId) => {
    try {
      const response = await axiosInstance.delete("/accounting/Note", {
        params: {
          NoteId: noteId,
          TagSearch: type,
        },
      });
      if (response.status === 200) {
        showToast(toast, "success", "Success", response.message);
        const controller = new AbortController();
        fetchData(controller);
      } else {
        showToast(toast, "error", "Error", response.error);
      }
    } catch (err) {
      console.log(err);

      showToast(
        toast,
        "error",
        "Error",
        err.request.response ? err.request.response : err.message
      );
    }
  };

  return (
    <Box sx={{ padding: 2 }}>
      <DataTable
        value={notes}
        loading={loading}
        paginator
        rows={5}
        showGridlines
      >
        <Column field="NoteId" header="Note ID" />
        <Column field="InvoiceRef" header="Invoice Ref" />
        <Column field="Description" header="Description" />
        <Column field="CreateByName" header="Created By" />
        <Column field="ApproveByName" header="Approved By" />
        <Column field="InvoiceNo" header="Invoice No" />
        <Column
          field="TaxableClaim"
          header="Taxable"
          body={(row) => row.TaxableClaim?.toFixed(2)}
        />
        <Column
          field="VatClaim"
          header="VAT"
          body={(row) => row.VatClaim?.toFixed(2)}
        />
        <Column
          field="Total"
          header="Total"
          body={(row) => row.Total?.toFixed(2)}
        />
        <Column field="CurrencyClaim" header="Currency" />

        <Column
          header="Approve"
          body={(rowData) => (
            <IconButton
              onClick={() => handleApprove(rowData.NoteId)}
              disabled={!hasApprovalAccess || rowData.InvoiceNo !== null}
              sx={{ color: colors.success }}
            >
              <DoneIcon />
            </IconButton>
          )}
          style={{ width: "120px" }}
        />

        <Column
          header="Reject"
          body={(rowData) => (
            <IconButton
              onClick={() => handleReject(rowData.NoteId)}
              disabled={!hasApprovalAccess || rowData.InvoiceNo !== null}
              sx={{ color: colors.alert }}
            >
              <ClearIcon />
            </IconButton>
          )}
          style={{ width: "120px" }}
        />
      </DataTable>
    </Box>
  );
}

export default NoteDetail;
