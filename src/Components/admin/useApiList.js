import { useCallback, useEffect, useState } from "react";

function useApiList(fetchList) {
    const [items, setItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadId, setReloadId] = useState(0);

    const refresh = useCallback(() => {
        setIsLoading(true);
        setError("");
        setReloadId((currentId) => currentId + 1);
    }, []);

    useEffect(() => {
        let isMounted = true;
        Promise.resolve()
            .then(fetchList)
            .then((response) => {
                if (!Array.isArray(response.data)) {
                    throw new Error("The backend list response was not a JSON array.");
                }
                if (isMounted) {
                    setItems(response.data);
                    setIsLoading(false);
                }
            })
            .catch((requestError) => {
                if (isMounted) {
                    setItems([]);
                    setError(requestError?.message || "Unable to load records.");
                    setIsLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, [fetchList, reloadId]);

    return { items, isLoading, error, refresh };
}

export default useApiList;
