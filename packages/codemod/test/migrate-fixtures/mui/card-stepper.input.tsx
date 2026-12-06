import { Card, CardHeader, CardContent, CardActions, Button, Stepper, Step, StepLabel, Breadcrumbs, Link, Typography } from "@mui/material";

export function Checkout() {
  return (
    <Card variant="outlined">
      <CardHeader title="سفارش" subheader="سه مرحله" />
      <CardContent>
        <Breadcrumbs>
          <Link href="/">خانه</Link>
          <Link href="/cart">سبد</Link>
          <Typography>پرداخت</Typography>
        </Breadcrumbs>
        <Stepper activeStep={1}>
          <Step><StepLabel>سبد</StepLabel></Step>
          <Step><StepLabel>نشانی</StepLabel></Step>
          <Step><StepLabel>پرداخت</StepLabel></Step>
        </Stepper>
      </CardContent>
      <CardActions>
        <Button variant="contained">ادامه</Button>
      </CardActions>
    </Card>
  );
}
