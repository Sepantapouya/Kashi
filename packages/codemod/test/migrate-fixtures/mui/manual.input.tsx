import { useState } from "react";
import { styled } from "@mui/material/styles";
import { makeStyles } from "@mui/styles";
import { Snackbar, Menu, MenuItem, Button, Grid } from "@mui/material";

const Title = styled("h2")(({ theme }) => ({ color: theme.palette.primary.main }));
const useStyles = makeStyles({ root: { padding: 8 } });

export function Legacy() {
  const classes = useStyles();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <div className={`${classes.root} MuiBox-root`}>
      <Title>قدیمی</Title>
      <Snackbar open message="ذخیره شد" autoHideDuration={3000} />
      <Button onClick={(e) => setAnchor(e.currentTarget)}>منو</Button>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        <MenuItem onClick={() => setAnchor(null)}>خروج</MenuItem>
      </Menu>
      <Grid container spacing={2}>
        <Grid item xs={6}>نیمه</Grid>
      </Grid>
    </div>
  );
}
