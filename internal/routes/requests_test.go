package routes

import (
	"errors"
	"fmt"
	"testing"

	"github.com/jackc/pgx/v5"
	"github.com/vladwithcode/sibra-site/internal/db"
)

func TestLeadContactError(t *testing.T) {
	for _, tc := range []struct {
		name, phone  string
		nameRequired bool
		valid        bool
	}{
		{"Ana", "6181594681", true, true},
		{"Ana", "618 159 4681", true, true},
		{"", "6181594681", false, true},
		{"", "6181594681", true, false},
		{"   ", "6181594681", true, false},
		{"Ana", "", true, false},
		{"Ana", "618159468", true, false},
		{"Ana", "abcdefghij", true, false},
	} {
		got := leadContactError(tc.name, tc.phone, tc.nameRequired)
		if (got == "") != tc.valid {
			t.Errorf("leadContactError(%q, %q, %v) = %q, want valid=%v",
				tc.name, tc.phone, tc.nameRequired, got, tc.valid)
		}
	}
}

func TestTemplateDataFromRequest(t *testing.T) {
	for _, tc := range []struct {
		name     string
		req      db.Request
		template string
	}{
		{"general contact", db.Request{Type: db.RequestTypeInfo}, "info_request"},
		{"property info", db.Request{Type: db.RequestTypeInfo, Property: "p1"}, "sbr_prop_info_req"},
		{"property visit", db.Request{Type: db.RequestTypeQuote, Property: "p1"}, "sibra_prop_request"},
		{"project visit", db.Request{Type: db.RequestTypeQuote, Project: "Conquistadores"}, "sibra_proj_request"},
		{"project lead", db.Request{Type: db.RequestTypeProj, Project: "Conquistadores"}, "sibra_proj_request"},
		{"project lead without name", db.Request{Type: db.RequestTypeProj}, "info_request"},
		{"sell", db.Request{Type: db.RequestTypeSell}, "sibra_sell_request"},
		{"prequalify", db.Request{Type: db.RequestTypePreq}, "sibra_preq_request"},
	} {
		got, err := getTemplateDataFromRequest(tc.req)
		if err != nil {
			t.Errorf("%s: unexpected error %v", tc.name, err)
			continue
		}
		if got.TemplateName != tc.template {
			t.Errorf("%s: template %q, want %q", tc.name, got.TemplateName, tc.template)
		}
	}
	if _, err := getTemplateDataFromRequest(db.Request{Type: "otro"}); err == nil {
		t.Error("unknown type: want an error")
	}
}

func TestIsBlogNotFound(t *testing.T) {
	if !isBlogNotFound(fmt.Errorf("scan: %w", pgx.ErrNoRows)) {
		t.Error("pgx.ErrNoRows should be a 404")
	}
	if !isBlogNotFound(db.ErrBlogPostNotFound) {
		t.Error("ErrBlogPostNotFound should be a 404")
	}
	if isBlogNotFound(errors.New("connection refused")) {
		t.Error("other errors must stay 500")
	}
}
