import { useState, useEffect, useRef, useCallback } from "react";
import axiosInstance from "../../../AuthMidleware";

import { Box, Typography, Button } from "@mui/material";
import { Toast } from "primereact/toast";

import AddIcon from "@mui/icons-material/Add";

import { colors } from "../../../Const";
import { showToast } from "../../../Helper";

import OfferTable from "../../../components/Accom Input/Rates/Offer/OfferTable";
import CreateOffer from "../../../components/Accom Input/Rates/Offer/CreateOffer";
import EditOffer from "../../../components/Accom Input/Rates/Offer/EditOffer";
import DuplicateOffer from "../../../components/Accom Input/Rates/Offer/DuplicateOffer";
import RateSheetMoreDetail from "../../../components/Accom Input/Accom Mini Components/RateSheetMoreDetail";

const HotelOffer = () => {
  const ratesheet = JSON.parse(sessionStorage.getItem("selectedRateSheet"));

  const toast = useRef(null);

  const [offers, setOffers] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [rowData, setRowData] = useState(null);
  const [openCopieDialog, setOpenCopieDialog] = useState(false);

  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 10,
    total_items: 0,
    total_pages: 0,
  });

  // Server-side filter states
  const [filterValidFrom, setFilterValidFrom] = useState(null);
  const [filterValidTo, setFilterValidTo] = useState(null);
  const [filterOfferType, setFilterOfferType] = useState(null);
  const [filterCategory, setFilterCategory] = useState(null);
  const [filterIsWeb, setFilterIsWeb] = useState(null);
  const [filterOfferName, setFilterOfferName] = useState("");

  const PAGE_SIZE = 10;

  const fetchOffer = useCallback(
    async (controller, page = 1) => {
      setLoading(true);
      try {
        const params = {
          RateSheetId: ratesheet.RateSheetId,
          page: page,
          page_size: PAGE_SIZE,
        };

        // Add filters only if they have values
        if (filterValidFrom)
          params.FilterValidFrom = filterValidFrom.toISOString().split("T")[0];
        if (filterValidTo)
          params.FilterValidTo = filterValidTo.toISOString().split("T")[0];
        if (filterOfferType) params.FilterOfferType = filterOfferType;
        if (filterCategory !== null) params.FilterCategory = filterCategory;
        if (filterIsWeb !== null) params.FilterIsWeb = filterIsWeb;
        if (filterOfferName) params.FilterOfferName = filterOfferName;

        const response = await axiosInstance.get(`/accom/Offer`, {
          params,
          signal: controller.signal,
        });

        setOffers(response.data.offers || []);

        if (response.data.pagination) {
          setPagination({
            page: response.data.pagination.page || page,
            page_size: PAGE_SIZE,
            total_items: response.data.pagination.total_items || 0,
            total_pages: response.data.pagination.total_pages || 0,
          });
        } else {
          setPagination({
            page: page,
            page_size: PAGE_SIZE,
            total_items: response.data.offers?.length || 0,
            total_pages: Math.ceil(
              (response.data.offers?.length || 0) / PAGE_SIZE
            ),
          });
        }

        setLoading(false);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          showToast(toast, "error", "Error", `Error to fetch offers: ${err}`);
          setLoading(false);
        }
      }
    },
    [
      ratesheet.RateSheetId,
      filterValidFrom,
      filterValidTo,
      filterOfferType,
      filterCategory,
      filterIsWeb,
      filterOfferName,
    ]
  );

  const handlePageChange = (newPage) => {
    const controller = new AbortController();
    fetchOffer(controller, newPage);
    return () => {
      controller.abort();
    };
  };

  const fetchOfferForm = useCallback(async () => {
    try {
      const response = await axiosInstance.get(`/accom/OfferForm`, {
        params: {
          RateSheetId: ratesheet.RateSheetId,
        },
      });
      if (response.status === 200) {
        setForm(response.data.form);
      }
    } catch (err) {
      showToast(toast, "error", "Error", `Error to fetch offers: ${err}`);
    }
  }, [ratesheet.RateSheetId]);

  useEffect(() => {
    const controller = new AbortController();
    fetchOffer(controller, 1);
    return () => {
      controller.abort();
    };
  }, [
    ratesheet.RateSheetId,
    filterValidFrom,
    filterValidTo,
    filterOfferType,
    filterCategory,
    filterIsWeb,
    filterOfferName,
    fetchOffer,
  ]);

  useEffect(() => {
    fetchOfferForm();
  }, [ratesheet.RateSheetId, fetchOfferForm]);

  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h4">Hotel Offers</Typography>
        <RateSheetMoreDetail ratesheet={ratesheet} />
        <Box style={{ marginLeft: "auto" }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            loading={form === null}
            sx={{
              ml: "auto",
              mb: 0.5,
              height: "2.5rem",
              backgroundColor: colors.primary,
            }}
            onClick={() => setOpenDialog(true)}
          >
            Create an Offer
          </Button>
        </Box>
      </Box>
      <OfferTable
        data={offers}
        openEditDialog={openEditDialog}
        setOpenEditDialog={setOpenEditDialog}
        setRowData={setRowData}
        setOpenCopieDialog={setOpenCopieDialog}
        toast={toast}
        showToast={showToast}
        fetchOffer={fetchOffer}
        loading={loading}
        setLoading={setLoading}
        form={form}
        pagination={pagination}
        onPageChange={handlePageChange}
        filterValidFrom={filterValidFrom}
        setFilterValidFrom={setFilterValidFrom}
        filterValidTo={filterValidTo}
        setFilterValidTo={setFilterValidTo}
        filterOfferType={filterOfferType}
        setFilterOfferType={setFilterOfferType}
        filterCategory={filterCategory}
        setFilterCategory={setFilterCategory}
        filterIsWeb={filterIsWeb}
        setFilterIsWeb={setFilterIsWeb}
        filterOfferName={filterOfferName}
        setFilterOfferName={setFilterOfferName}
      />
      {openDialog && (
        <CreateOffer
          open={openDialog}
          handleClose={() => setOpenDialog(false)}
          form={form}
          fetchOffer={fetchOffer}
          fetchOfferForm={fetchOfferForm}
          showToast={showToast}
          toast={toast}
        />
      )}
      {openEditDialog && (
        <EditOffer
          open={openEditDialog}
          handleClose={() => setOpenEditDialog(false)}
          form={form}
          fetchOffer={fetchOffer}
          fetchOfferForm={fetchOfferForm}
          showToast={showToast}
          toast={toast}
          rowData={rowData}
        />
      )}
      {openCopieDialog && (
        <DuplicateOffer
          open={openCopieDialog}
          handleClose={() => setOpenCopieDialog(false)}
          form={form}
          fetchOffer={fetchOffer}
          fetchOfferForm={fetchOfferForm}
          showToast={showToast}
          toast={toast}
          rowData={rowData}
        />
      )}
    </Box>
  );
};

export default HotelOffer;
