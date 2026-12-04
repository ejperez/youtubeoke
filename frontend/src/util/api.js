export async function fetchJson(url, options, errorMessage = "Request failed") {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`${errorMessage} (${response.status}).`);
  }

  return response.json();
}
