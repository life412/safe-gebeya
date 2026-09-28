package services

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
)

func getBaseURL() string {
	url := os.Getenv("STARPAY_BASE_URL")
	if url == "" {
		return "https://api.starpay.com"
	}
	return url
}

type CreateOrderRequest struct {
	Amount        float64 `json:"amount"`
	Currency      string  `json:"currency"`
	TransactionID string  `json:"transaction_id"`
}

type CreateOrderResponse struct {
	PaymentURL string `json:"payment_url"`
	Reference  string `json:"reference"`
}

type RemitFundsRequest struct {
	Amount            float64 `json:"amount"`
	Currency          string  `json:"currency"`
	TransactionID     string  `json:"transaction_id"`
	BankAccountNumber string  `json:"bank_account_number"`
	BankCode          string  `json:"bank_code"`
}

type RefundOrderRequest struct {
	Amount        float64 `json:"amount"`
	Currency      string  `json:"currency"`
	TransactionID string  `json:"transaction_id"`
}

func CreateOrder(amount float64, currency, transactionID string) (*CreateOrderResponse, error) {
	if os.Getenv("MOCK_STARPAY") == "true" {
		return &CreateOrderResponse{
			PaymentURL: "https://mock.starpay.com/pay/" + transactionID,
			Reference:  "mock-ref-" + transactionID,
		}, nil
	}

	reqBody := CreateOrderRequest{
		Amount:        amount,
		Currency:      currency,
		TransactionID: transactionID,
	}
	jsonData, _ := json.Marshal(reqBody)

	req, err := http.NewRequest("POST", getBaseURL()+"/trdp/order", bytes.NewBuffer(jsonData))
	if err != nil {
		return nil, err
	}

	apiKey := os.Getenv("STARPAY_API_KEY")
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("x-api-secret", apiKey)

	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("starpay create order failed: %d - %s", resp.StatusCode, string(body))
	}

	var res CreateOrderResponse
	if err := json.NewDecoder(resp.Body).Decode(&res); err != nil {
		return nil, err
	}

	return &res, nil
}

func RemitFunds(amount float64, currency, transactionID, bankAccount, bankCode string) error {
	if os.Getenv("MOCK_STARPAY") == "true" {
		return nil
	}

	reqBody := RemitFundsRequest{
		Amount:            amount,
		Currency:          currency,
		TransactionID:     transactionID,
		BankAccountNumber: bankAccount,
		BankCode:          bankCode,
	}
	jsonData, _ := json.Marshal(reqBody)

	req, err := http.NewRequest("POST", getBaseURL()+"/trdp/remit", bytes.NewBuffer(jsonData))
	if err != nil {
		return err
	}

	apiKey := os.Getenv("STARPAY_API_KEY")
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("x-api-secret", apiKey)

	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		body, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("starpay remit failed: %d - %s", resp.StatusCode, string(body))
	}

	return nil
}

func RefundOrder(amount float64, currency, transactionID string) error {
	if os.Getenv("MOCK_STARPAY") == "true" {
		return nil
	}

	reqBody := RefundOrderRequest{
		Amount:        amount,
		Currency:      currency,
		TransactionID: transactionID,
	}
	jsonData, _ := json.Marshal(reqBody)

	req, err := http.NewRequest("POST", getBaseURL()+"/trdp/refund", bytes.NewBuffer(jsonData))
	if err != nil {
		return err
	}

	apiKey := os.Getenv("STARPAY_API_KEY")
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("x-api-secret", apiKey)

	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		body, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("starpay refund failed: %d - %s", resp.StatusCode, string(body))
	}

	return nil
}
