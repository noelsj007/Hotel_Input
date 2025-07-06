/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from '../../../../AuthMidleware';

import { Dialog } from 'primereact/dialog';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { ProgressSpinner } from 'primereact/progressspinner';


const RateReport = ({ ratesheet, open, handleClose, toast, showToast }) => {
    const [loading, setLoading] = useState(false);
    const [rates, setRates] = useState([]);


    useEffect(() => {
        const fetchRates = async () => {
            if (!ratesheet?.RateSheetId) return;

            setLoading(true);
            try {
                const response = await axiosInstance.get('/accom/RateReport', {
                    params: {
                        RateSheetId: ratesheet.RateSheetId,
                    }
                });
                if (response.status === 200) {
                    setRates(response.data.rates);
                } else {
                    showToast(toast, 'error', 'Error', response.data.details);
                }
            } catch (error) {
                showToast(toast, 'error', 'Error', error.response?.data?.details || error.message);
            } finally {
                setLoading(false);
            }
        };

        if (open) {
            fetchRates();
        }
    }, [open, ratesheet, toast, showToast]);

    return (
        <Dialog
            header="Tariff Report"
            visible={open}
            onHide={handleClose}
            style={{ width: '90vw', height: '90vw' }}
            maximizable
            modal
        >
            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                    <ProgressSpinner />
                </div>
            ) : (
                <DataTable value={rates} scrollable scrollHeight="100%" stripedRows>
                    <Column field="RoomName" header="Room Name" />
                    <Column field="PlanName" header="Plan" />
                    <Column field="Occupancy" header="Occupancy" />
                    <Column field="Type" header="Type" />
                    <Column field="CurrencyClaim" header="Currency" />
                    <Column field="MinimumStay" header="Min Stay" />
                    <Column field="ValidFrom" header="Valid From" />
                    <Column field="ValidTo" header="Valid To" />
                    <Column field="ClaimAdultRate" header="Adult Rate" />
                    <Column field="ClaimTeenRate" header="Teen Rate" />
                    <Column field="ClaimChildRate" header="Child Rate" />
                    <Column field="ClaimInfantRate" header="Infant Rate" />
                </DataTable>
            )}
        </Dialog>
    );
};


export default RateReport;
