
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, Typography } from "@mui/material";
import PropTypes from "prop-types";

import { formatDate } from "../../../Helper";

const DialogPeriodList = ({ openDialog, handleCloseDialog, selectedValidities }) => {

    return (
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
            <DialogTitle>List of Periods</DialogTitle>
            <DialogContent>
                {selectedValidities.map((validity, index) => (
                <Typography key={index} variant="body1" gutterBottom>
                    From: {formatDate(validity.ValidFrom)} To: {formatDate(validity.ValidTo)}
                </Typography>
                ))}
            </DialogContent>
            <DialogActions>
                <Button onClick={handleCloseDialog} color="primary">Close</Button>
            </DialogActions>
        </Dialog>
    );
};
DialogPeriodList.propTypes = {
    openDialog: PropTypes.bool.isRequired,
    handleCloseDialog: PropTypes.func.isRequired,
    selectedValidities: PropTypes.arrayOf(
        PropTypes.shape({
            ValidFrom: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
            ValidTo: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)])
        })
    ).isRequired
};

export default DialogPeriodList;
