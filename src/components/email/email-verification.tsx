import * as React from 'react';

interface EmailTemplateProps {
  confirmationLink: string;
}

export const EmailTemplateVerification: React.FC<Readonly<EmailTemplateProps>> = ({
  confirmationLink,
}) => (
  <div>
    <p><a href={confirmationLink}>Click Here</a> Verifying your email</p>
  </div>
);
