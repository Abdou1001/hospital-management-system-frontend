import axios from "axios";

export default axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,

    withCredentials: true,
    timeout: 30000,
});
