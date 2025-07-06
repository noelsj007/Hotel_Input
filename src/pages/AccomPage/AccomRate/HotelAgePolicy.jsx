import { useState, useEffect, useRef } from "react";
import axiosInstance from "../../../AuthMidleware";

import { Box, Typography, Button, IconButton } from "@mui/material";
import { Toast } from "primereact/toast";
import { Dialog } from "primereact/dialog";

import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";

import AgePolicyTable from "../../../components/Accom Input/Rates/AgePolicy/AgePolicyTable";
import CreateAgePolicy from "../../../components/Accom Input/Rates/AgePolicy/CreateAgePolicy";
import RateSheetMoreDetail from "../../../components/Accom Input/Accom Mini Components/RateSheetMoreDetail";

import { showToast } from "../../../Helper";
import { colors } from "../../../Const";

export default function HotelAgePolicy() {
  const toast = useRef(null);
  const ratesheet =
    JSON.parse(sessionStorage.getItem("selectedRateSheet")) || {};

  const [loading, setLoading] = useState(false);
  const [policies, setPolicies] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);

  const fetchPolicies = async (controller) => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/accom/AgePolicy", {
        params: { RateSheetId: ratesheet.RateSheetId },
        signal: controller.signal,
      });
      setPolicies(res.data.age_policy || []);
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        showToast(toast, "error", "Error", err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const c = new AbortController();
    fetchPolicies(c);
    return () => c.abort();
  }, [ratesheet.RateSheetId]);

  const hasExistingPolicy = policies.length > 0;

  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h4">Age Policy</Typography>
        <RateSheetMoreDetail ratesheet={ratesheet} />
        <Button
          variant="contained"
          startIcon={hasExistingPolicy ? <EditIcon /> : <AddIcon />}
          sx={{
            ml: "auto",
            mb: 0.5,
            height: "2.5rem",
            backgroundColor: colors.primary,
          }}
          onClick={() => setOpenDialog(true)}
        >
          {hasExistingPolicy ? "Edit Age Policy" : "Create Age Policy"}
        </Button>
      </Box>
      <AgePolicyTable
        data={policies}
        rowPerPage={10}
        totalRecords={policies.length}
        toast={toast}
        showToast={showToast}
        fetchPolicies={fetchPolicies}
        loading={loading}
        setLoading={setLoading}
      />
      <Dialog
        header="Edit Age Policy"
        visible={openDialog}
        onHide={() => setOpenDialog(false)}
        style={{ width: "70%", minHeight: "75%" }}
      >
        <CreateAgePolicy
          ratesheet={ratesheet}
          showToast={showToast}
          toast={toast}
          onClose={async () => {
            const c = new AbortController();
            await fetchPolicies(c);
            setOpenDialog(false);
          }}
          policies={policies}
        />
      </Dialog>
    </Box>
  );
}
