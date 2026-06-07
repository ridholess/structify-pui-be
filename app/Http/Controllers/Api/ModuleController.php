<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Module;
use Illuminate\Http\Request;

class ModuleController extends Controller
{
    public function index()
    {
        $modules = Module::withCount('questions')->get();
        return response()->json([
            'success' => true,
            'message' => 'Modules fetched successfully',
            'data' => $modules
        ]);
    }
}
