import React from "react";
import { Head } from "@inertiajs/react";

function Layout({ children }) {
  return (
    <>
      <Head>
        <title>My App</title>
      </Head>
      
      {children}
    </>
  );
}

export default Layout;