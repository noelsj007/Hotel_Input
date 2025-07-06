/* eslint-disable react/prop-types */
import { useState } from "react";
import axiosInstance from '../../AuthMidleware';

import { Box, Button, CircularProgress } from "@mui/material";
import { TabView, TabPanel } from 'primereact/tabview';
import { Dialog } from 'primereact/dialog';

import TableError from "./TableError";
import TableValidated from "./TableValidated";
import TableDeleted from "./TableDeleted";


import { colors } from "../../Const";

const ResaBotTabView = ({ data, toast, agencyCode }) => {
    const [loading, setLoading] = useState(false);
    const [pendingData, setPendingData] = useState(data.failed_json);
    const [validatedData, setValidatedData] = useState(data.successful_json)
    const [deletedData, setDeletedData] = useState([]);

    const [failedErrorMsg, setFailedErrorMsg] = useState(null);
    const [failedInsert, setFailedInsert] = useState([]);

    const handleSave = async () => {
    setLoading(true);

    try {
        const response = await axiosInstance.post(
        "/api/v2/reservationBot/ProcessTransfer",
        validatedData, {
            params: {
                agency_code: agencyCode.agencyCode
            }
        }
        );

        if (response.status === 200) {
            toast.current?.show({
                severity: "success",
                summary: "Success",
                detail: "Booking Created",
            });
            setFailedInsert(response.data.failed_json);
            setFailedErrorMsg(response.data.message);
        } else {
        toast.current?.show({
            severity: "error",
            summary: "Error",
            detail: "An error occurred",
        });
        }
    } catch (error) {
        console.error(error);
        toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "An error occurred",
        });
    } finally {
        setLoading(false);
    }
    };

  return (
    <Box>
        <TabView>
            <TabPanel header={`Validated (${validatedData.length})`}>
                <Box
                    sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    width: "100%",
                    }}
                >
                    <Button
                    sx={{ backgroundColor: colors.success }}
                    variant="contained"
                    onClick={handleSave}
                    disabled={loading}
                    >
                    {loading ? <CircularProgress size={24} color="inherit" /> : "Save Booking"}
                    </Button>
                </Box>
                <TableValidated 
                    validatedData={validatedData}
                    setValidatedData={setValidatedData}
                    setDeletedData={setDeletedData}
                />
            </TabPanel>
            <TabPanel header={`Pending (${pendingData.length})`}>
                <TableError
                    setValidatedData={setValidatedData}
                    pendingData={pendingData}
                    setPendingData={setPendingData}
                    setDeletedData={setDeletedData}
                    hotel={data.hotel_data}
                    transfer={data.transfer_data}
                />
            </TabPanel>
            <TabPanel header={`Deleted (${deletedData.length})`}>
                <TableDeleted
                    deletedData={deletedData}
                />
            </TabPanel>
        </TabView>
        <Dialog 
            header={failedErrorMsg || "Failed Insertions"}
            visible={failedInsert.length > 0} 
            style={{ display: "flex", width: '80%', height: '85%' }} 
            onHide={() => setFailedInsert([])}
            maximizable
            modal
        >
            <Box sx={{ maxHeight: '100%', overflowY: 'auto' }}>
                {failedInsert.map((item, index) => (
                    <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #ccc', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', mb: 1 }}>
                        <Box sx={{ width: 180, fontWeight: 'bold' }}>API Log:</Box>
                        <Box sx={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>{item.api_error_log || 'N/A'}</Box>
                    </Box>

                    <Box sx={{ display: 'flex', mb: 1 }}>
                        <Box sx={{ width: 180, fontWeight: 'bold' }}>Business Partner Ref:</Box>
                        <Box>{item.folder?.businessPartnerRef || 'N/A'}</Box>
                    </Box>

                    <Box sx={{ display: 'flex', mb: 1 }}>
                        <Box sx={{ width: 180, fontWeight: 'bold' }}>Dossier Name:</Box>
                        <Box>{item.folder?.dossierName || 'N/A'}</Box>
                    </Box>

                    <Box sx={{ display: 'flex', mb: 1 }}>
                        <Box sx={{ width: 180, fontWeight: 'bold' }}>Date From:</Box>
                        <Box>{item.folder?.dateFrom || 'N/A'}</Box>
                    </Box>

                    <Box sx={{ display: 'flex', mb: 1 }}>
                        <Box sx={{ width: 180, fontWeight: 'bold' }}>Date To:</Box>
                        <Box>{item.folder?.dateTo || 'N/A'}</Box>
                    </Box>

                    <Box sx={{ display: 'flex', mb: 1 }}>
                        <Box sx={{ width: 180, fontWeight: 'bold' }}>Brand:</Box>
                        <Box>{item.brand || 'N/A'}</Box>
                    </Box>
                    </Box>
                ))}
            </Box>
        </Dialog>
    </Box>
  );
};

export default ResaBotTabView;
